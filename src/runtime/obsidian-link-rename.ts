import {
  planMindMapDocumentUrlRewrite, readLiveProjectRecords, rewriteLiveProjectDocumentUrls,
  type DocumentRecord, type DocumentUrlChange, type DocumentUrlRewrite, type KmindApp,
} from "@kmind/app";
import { applyCommandBatch, DefaultIdGenerator, isWithheldWhiteboardSource } from "@kmind/core";
import type { App, TAbstractFile, TFile, TFolder } from "obsidian";

import { containsRenamedLink, createObsidianRenameUrlRewrite, isObsidianMapPath, projectMayContainRenamedLink, type ObsidianFileMove } from "../host/obsidian/obsidian-renamed-link";
import { acquireObsidianEditLease, type ObsidianEditLease } from "./obsidian-edit-lease";

/** Obsidian's file manager reads this same setting via Vault.getConfig (absent in the public typings). */
export function readObsidianAlwaysUpdateLinks(vault: App["vault"]): boolean {
  const value: unknown = (vault as App["vault"] & { getConfig(key: string): unknown }).getConfig("alwaysUpdateLinks");
  if (typeof value !== "boolean") throw new Error("Invalid Obsidian alwaysUpdateLinks setting.");
  return value;
}

type FolderMove = { moves: ObsidianFileMove[]; waiting: Set<TAbstractFile> };

/** Obsidian reports a folder first and can update descendant paths asynchronously afterwards. */
export function createObsidianFileMoveCollector() {
  const descendants = new WeakMap<TAbstractFile, ObsidianFileMove & { folder: FolderMove }>();
  return (entry: TAbstractFile, oldPath: string): ObsidianFileMove[] => {
    const previous = descendants.get(entry);
    if (previous) {
      descendants.delete(entry);
      if (previous.from === oldPath && previous.to === entry.path) {
        const { folder } = previous;
        return folder.waiting.delete(entry) && folder.waiting.size === 0 ? folder.moves : [];
      }
    }
    if (entry.path === oldPath) return [];
    const folder: FolderMove = { moves: [], waiting: new Set() };
    const pending = [{ entry, from: oldPath, to: entry.path }];
    while (pending.length) {
      const { entry: current, from, to } = pending.pop()!;
      if (current !== entry) descendants.set(current, { from, to, folder });
      if ("children" in current) {
        for (const child of (current as TFolder).children) {
          const name = child.path.slice(child.path.lastIndexOf("/") + 1);
          pending.push({ entry: child, from: `${from}/${name}`, to: `${to}/${name}` });
        }
      } else {
        folder.moves.push({ from, to });
        if (current.path !== to) folder.waiting.add(current);
      }
    }
    return folder.waiting.size === 0 ? folder.moves : [];
  };
}

type EditingProject = {
  app: KmindApp;
  writeLinkChanges(changes: readonly DocumentUrlChange[]): Promise<void>;
};

type DiskLinkStore = {
  list(): Promise<DocumentRecord[]>;
  write(changes: readonly DocumentUrlChange[], checkpointName: string): Promise<void>;
};

export type ObsidianLinkRenameIssue = {
  path: string;
  mapTitle?: string | undefined;
  reason: "lease" | "read" | "save" | "withheld" | "changed";
  error?: unknown;
};

type LinkRenameOptions = {
  vault: Pick<App["vault"], "getFiles" | "getName" | "read">;
  getEditingProject(file: TFile): EditingProject | null;
  createDiskStore(file: TFile, text: string, isEditable: () => boolean): DiskLinkStore;
  alwaysUpdateLinks(): boolean;
  confirm(count: { maps: number; links: number }): Promise<boolean>;
  report(issues: readonly ObsidianLinkRenameIssue[]): void;
  checkpointName: string;
  acquireLease?: ((file: TFile) => Promise<ObsidianEditLease>) | undefined;
};

function planRecords(records: readonly DocumentRecord[], rewrite: DocumentUrlRewrite) {
  const withheld: string[] = [];
  const changes = records.flatMap((record) => {
    if (isWithheldWhiteboardSource(record.doc)) {
      if (containsRenamedLink(JSON.stringify(record.doc), rewrite)) withheld.push(record.title || record.id);
      return [];
    }
    const plan = planMindMapDocumentUrlRewrite(record.doc, rewrite);
    return plan.count ? [{ record, ...plan }] : [];
  });
  return { changes, withheld };
}

/** Renames are processed in delivery order, with one review of all maps for each Vault event. */
export function createObsidianLinkRenameHandler(options: LinkRenameOptions) {
  const acquireLease = options.acquireLease ?? acquireObsidianEditLease;
  let stopped = false;
  let queue: Promise<void> = Promise.resolve();

  const follow = async (moves: readonly ObsidianFileMove[]): Promise<void> => {
    if (stopped || moves.length === 0) return;
    const rewrite = createObsidianRenameUrlRewrite(moves, options.vault.getName());
    const automatic = options.alwaysUpdateLinks();
    const issues: ObsidianLinkRenameIssue[] = [];
    const reportWithheld = (file: TFile, plan: ReturnType<typeof planRecords>) => {
      for (const mapTitle of plan.withheld) issues.push({ path: file.path, mapTitle, reason: "withheld" });
    };

    const rewriteClosed = async (file: TFile, expected?: ReadonlyMap<string, number>, screenedText?: string): Promise<void> => {
      let lease: ObsidianEditLease | undefined;
      let reason: ObsidianLinkRenameIssue["reason"] = "lease";
      try {
        lease = await acquireLease(file);
        if (!lease.isEditable()) {
          issues.push({ path: file.path, reason });
          return;
        }
        reason = "read";
        const text = await options.vault.read(file);
        if (stopped) return;
        if (text !== screenedText && !projectMayContainRenamedLink(text, rewrite)) {
          if (expected) issues.push({ path: file.path, reason: "changed" });
          return;
        }
        const store = options.createDiskStore(file, text, lease.isEditable);
        const plan = planRecords(await store.list(), rewrite);
        if (!expected) reportWithheld(file, plan);
        if (expected && (plan.changes.length !== expected.size || plan.changes.some(({ record, count }) => expected.get(record.id) !== count))) {
          issues.push({ path: file.path, reason: "changed" });
          return;
        }
        if (stopped || plan.changes.length === 0) return;
        reason = "save";
        const changes = plan.changes.map(({ record, commands }) => {
          const result = applyCommandBatch(record.doc, commands, new DefaultIdGenerator());
          if (!result.ok) throw new Error(result.error);
          return { source: record, doc: result.doc };
        });
        await store.write(changes, options.checkpointName);
      } catch (error) {
        issues.push({ path: file.path, reason, error });
      } finally {
        await lease?.release();
      }
    };

    const rewriteOpen = async (file: TFile, owner: EditingProject, expected?: ReadonlyMap<string, number>): Promise<void> => {
      try {
        await rewriteLiveProjectDocumentUrls(owner.app, { rewrite, expected, writeInactive: owner.writeLinkChanges });
      } catch (error) {
        issues.push({ path: file.path, reason: "save", error });
      }
    };

    const review = new Map<TFile, ReadonlyMap<string, number>>();
    let maps = 0;
    let links = 0;
    for (const file of options.vault.getFiles()) {
      if (stopped) return;
      if (!isObsidianMapPath(file.path) || file.path.startsWith(".kmind-zen/")) continue;
      const owner = options.getEditingProject(file);
      try {
        const text = owner ? null : await options.vault.read(file);
        if (stopped) return;
        if (text !== null && !projectMayContainRenamedLink(text, rewrite)) continue;
        if (text !== null && automatic) {
          const nowOpen = options.getEditingProject(file);
          if (nowOpen) await rewriteOpen(file, nowOpen);
          else await rewriteClosed(file, undefined, text);
          continue;
        }
        const records = owner
          ? (await readLiveProjectRecords(owner.app)).records
          : await options.createDiskStore(file, text!, () => false).list();
        if (stopped) return;
        const plan = planRecords(records, rewrite);
        reportWithheld(file, plan);
        if (plan.changes.length === 0) continue;
        if (owner && automatic) {
          await rewriteOpen(file, owner);
          continue;
        }
        review.set(file, new Map(plan.changes.map(({ record, count }) => [record.id, count])));
        maps += plan.changes.length;
        for (const { count } of plan.changes) links += count;
      } catch (error) {
        issues.push({ path: file.path, reason: "read", error });
      }
    }

    if (review.size && await options.confirm({ maps, links })) {
      for (const [file, expected] of review) {
        if (stopped) return;
        const owner = options.getEditingProject(file);
        if (owner) await rewriteOpen(file, owner, expected);
        else await rewriteClosed(file, expected);
      }
    }
    if (!stopped && issues.length) options.report(issues);
  };

  return {
    rename(moves: readonly ObsidianFileMove[]): Promise<void> {
      const next = queue.then(() => follow(moves));
      queue = next.then(() => {}, () => {});
      return next;
    },
    dispose() { stopped = true; },
  };
}
