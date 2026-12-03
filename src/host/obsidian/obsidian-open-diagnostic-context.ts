import { collectProjectAssetReferences, createDiagnosticOpenContext, diagnosticDirectory, DIAGNOSTIC_ATTACHMENT_MAX_BYTES,
  type DiagnosticObservation, type DocumentRecord } from "@kmind/app";
import type { App, TFile } from "obsidian";
import { resolveObsidianProjectDirectory } from "./obsidian-project-directory";
import { readObsidianDiagnosticFile } from "./obsidian-diagnostic-source";
import { sha256Hex } from "../../storage/hash";

export function createObsidianOpenAttempt(file: TFile, entry: string) {
  const context = createDiagnosticOpenContext(entry);
  context.filePath = file.path;
  return { context, stat: { ...file.stat }, versions: {} as DiagnosticObservation, records: [] as DocumentRecord[], assetPaths: new Map<string, number | null>() };
}
export type ObsidianOpenAttempt = ReturnType<typeof createObsidianOpenAttempt>;

export function observeObsidianRoot(attempt: ObsidianOpenAttempt, rootDocId: string) {
  attempt.context.rootDocId = rootDocId;
  if (rootDocId !== "." && rootDocId !== ".." && !/[/\\\u0000-\u001f]/.test(rootDocId)) {
    attempt.context.projectDirectory = resolveObsidianProjectDirectory(rootDocId);
  }
}

export async function finishObsidianOpenAttempt(attempt: ObsidianOpenAttempt, app: App, file: TFile) {
  const { context } = attempt;
  const svg = context.files.svg;
  const path = context.filePath!;
  const adapter = app.vault.adapter;
  if (svg.status === "read" && svg.size !== null && svg.size <= DIAGNOSTIC_ATTACHMENT_MAX_BYTES) {
    try {
      const stat = await adapter.stat(path);
      if (stat?.type === "file" && stat.size === attempt.stat.size && stat.mtime === attempt.stat.mtime && stat.ctime === attempt.stat.ctime) {
        const bytes = await readObsidianDiagnosticFile(app, path, file)(DIAGNOSTIC_ATTACHMENT_MAX_BYTES, { cancelled: false, onCancel: () => () => {} });
        const current = await adapter.stat(path);
        if (current?.type === "file" && current.size === stat.size && current.mtime === stat.mtime && current.ctime === stat.ctime) {
          svg.sha256 = await sha256Hex(bytes);
          svg.sha256Source = "after-failure";
        }
      }
    } catch {
      // Keep the opening observation if the failed file changed or readback is unavailable.
    }
  }
  if (context.projectDirectory) {
    try {
      const dir = context.projectDirectory;
      if (await adapter.exists(dir)) {
        const entries = await adapter.list(dir);
        const items = [...entries.files.map(path => ({ path, isDirectory: false })), ...entries.folders.map(path => ({ path, isDirectory: true }))];
        const bounded = await Promise.all(items.slice(0, 64).map(async ({ path, isDirectory }) => {
          const stat = isDirectory ? null : await adapter.stat(path).catch(() => null);
          return { name: path.slice(dir.length + 1), size: stat?.size ?? null, isDirectory };
        }));
        context.directory = { ...diagnosticDirectory(bounded), truncated: items.length > bounded.length };
      } else context.directory = { ...context.directory, status: "missing", source: "after-failure" };
    } catch {
      context.directory = { ...context.directory, status: "read-failed", source: "after-failure" };
    }
  }
  // Plugin-owned resources live in the project directory or SVG. Resolve explicit local
  // resource references through the same vault link resolver used by Obsidian.
  for (const record of attempt.records) {
    try {
      for (const id of collectProjectAssetReferences([record])) {
        const entry = record.doc.assets?.[id];
        const url = entry && entry.kind !== "json" ? entry.dataUrl : null;
        if (!url || /^[a-z][a-z\d+.-]*:/i.test(url) || url.startsWith("/")) continue;
        const asset = app.metadataCache.getFirstLinkpathDest(url, path);
        if (asset) attempt.assetPaths.set(asset.path, asset.stat.size);
      }
    } catch {
      // An invalid document has no reliable reference inventory.
    }
  }
  attempt.records = [];
}
