import { FileView, Scope, type Menu, type TFile, type Workspace, type WorkspaceLeaf } from "obsidian";
import { createRoot, type Root } from "react-dom/client";

import type { KeyCombo } from "@kmind/app";

import type { ObsidianMapTarget } from "../host/obsidian/obsidian-map-address";
import type { ObsidianRuntime } from "../runtime/create-obsidian-runtime";
import { KmindObsidianViewApp } from "../ui/kmind-obsidian-view-app";
import { openObsidianFileFrom, takeObsidianOpenEntry } from "./obsidian-diagnostic-entry";
import { createObsidianKeyClaims } from "./obsidian-key-claims";

export const VIEW_TYPE_KMIND = "kmind-zen-view";
export const KMIND_FILE_VIEW_ICON = "kmind-zen-map";
/**
 * Registered with `addIcon` (a 100 grid). Drawn on Lucide's 24 grid with the host's icon stroke width, so it
 * matches the neighbouring Lucide icons in the ribbon and the tab header.
 */
export const KMIND_FILE_VIEW_ICON_SVG =
  `<g transform="scale(4.1667)" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" style="stroke-width: var(--icon-stroke, 2px)">` +
  `<rect x="2" y="9" width="6" height="6" rx="1.5"/>` +
  `<path d="M8 12h2.5c2 0 2-6 4.5-6h2"/>` +
  `<path d="M10.5 12c2 0 2 6 4.5 6h2"/>` +
  `<rect x="17" y="3.5" width="5" height="5" rx="1.25"/>` +
  `<rect x="17" y="15.5" width="5" height="5" rx="1.25"/>` +
  `</g>`;

type RuntimeLoadResult = ObsidianRuntime | Error | null;

function createRuntimeLoad(file: TFile, entry: string) {
  let resolveReady!: (result: RuntimeLoadResult) => void;
  const ready = new Promise<RuntimeLoadResult>((resolve) => { resolveReady = resolve; });
  const load = {
    file,
    entry,
    ready,
    /** The latest result: the view app reports again when it replaces its runtime. */
    latest: null as RuntimeLoadResult,
    settle(result: RuntimeLoadResult): void {
      load.latest = result;
      resolveReady(result);
    },
  };
  return load;
}

/**
 * A map view. The runtime reads and writes the file itself, so the view is a plain `FileView`
 * (phase-25.9): Obsidian does not read the file for it on open or on every modification, and
 * keeps no copy of the file's text per pane.
 *
 * The view's own Obsidian scope claims the keys the map takes in whiteboard mode (phase-34.16): Obsidian's
 * hotkeys run before the view's window listener, so without a claim one press would also run an Obsidian
 * command bound to the same keys. A claim does not handle or prevent the key: KMind's own listeners still do.
 */
export class KmindFileView extends FileView {
  private reactRoot: Root | null = null;
  private runtimeLoad: ReturnType<typeof createRuntimeLoad> | null = null;
  private readonly keyClaims: ReturnType<typeof createObsidianKeyClaims>;

  constructor(
    leaf: WorkspaceLeaf,
    private readonly getDragUriList: () => string,
    private readonly addPaneMenuItems: (menu: Menu, view: KmindFileView) => void,
  ) {
    super(leaf);
    const scope = new Scope(this.app.scope);
    this.scope = scope;
    this.keyClaims = createObsidianKeyClaims(scope);
  }

  override getViewType(): string {
    return VIEW_TYPE_KMIND;
  }

  override getIcon(): string {
    return KMIND_FILE_VIEW_ICON;
  }

  /** The tab's context menu and its "more options" menu. Obsidian raises "file-menu" there for editable file views only. */
  override onPaneMenu(menu: Menu, source: string): void {
    super.onPaneMenu(menu, source);
    this.addPaneMenuItems(menu, this);
  }

  override getDisplayText(): string {
    return this.file?.basename ? `${this.file.basename}.kmindz` : "KMind";
  }

  override async onLoadFile(file: TFile): Promise<void> {
    this.renderReact(file);
  }

  override async onUnloadFile(file: TFile): Promise<void> {
    const load = this.runtimeLoad;
    if (load?.file !== file) return;
    await this.flushOpenEditorsOnLeave();
    if (this.runtimeLoad === load) this.clearRuntimeLoad();
  }

  override async onOpen(): Promise<void> {
    this.contentEl.empty();
    this.contentEl.addClass("kmind-zen");
    (this.contentEl as HTMLElement).style.padding = "0";
    (this.contentEl as HTMLElement).style.position = "relative";

    const container = this.contentEl.createEl("div", { cls: "kmind-zen-view" });
    container.style.position = "absolute";
    container.style.inset = "0";
    this.reactRoot = createRoot(container);
    this.renderReact(this.file);
  }

  override async onClose(): Promise<void> {
    await this.flushOpenEditorsOnLeave();
    this.clearRuntimeLoad();
    this.claimHostKeys([]);
    try {
      this.reactRoot?.unmount();
    } finally {
      this.reactRoot = null;
    }
  }

  async waitForRuntime(file: TFile): Promise<ObsidianRuntime | null> {
    const load = this.runtimeLoad;
    if (!load || load.file !== file) return null;
    const result = await load.ready;
    if (this.runtimeLoad !== load) return null;
    if (result instanceof Error) throw result;
    return result;
  }

  /** The runtime showing this view's file, once its canvas is ready. */
  get runtime(): ObsidianRuntime | null {
    const latest = this.runtimeLoad?.latest;
    return latest && !(latest instanceof Error) ? latest : null;
  }

  private async flushOpenEditorsOnLeave(): Promise<void> {
    await this.runtime?.app.getCanvasPort()?.flushOpenEditorsOnLeave?.({ preserveDraftOnFailure: true });
  }

  private clearRuntimeLoad(): void {
    this.runtimeLoad?.settle(null);
    this.runtimeLoad = null;
  }

  /** Makes `combos` the keys this view's scope claims (see `createObsidianKeyClaims`). */
  private readonly claimHostKeys = (combos: readonly KeyCombo[]): void => {
    this.keyClaims.claim(combos);
  };

  private renderReact(file: TFile | null): void {
    if (!this.reactRoot) return;
    if (this.runtimeLoad?.file !== file) {
      this.clearRuntimeLoad();
      if (file) {
        const entry = takeObsidianOpenEntry(this.leaf, file, this.app.workspace.layoutReady ? "file-view-load" : "workspace-layout-load");
        this.runtimeLoad = createRuntimeLoad(file, entry);
      }
    }
    this.reactRoot.render(
      <KmindObsidianViewApp
        file={file}
        diagnosticEntry={this.runtimeLoad?.entry ?? "file-view-load"}
        hostApp={this.app}
        hostLeaf={this.leaf}
        claimHostKeys={this.claimHostKeys}
        getDragUriList={this.getDragUriList}
        onRuntimeSettled={this.runtimeLoad?.settle}
      />,
    );
  }
}

export async function openObsidianMap(args: {
  workspace: Workspace;
  file: TFile;
  target: ObsidianMapTarget;
  viewUnavailableMessage: string;
}): Promise<void> {
  const { workspace, file, target } = args;
  const existing = workspace.getLeavesOfType(VIEW_TYPE_KMIND).find((leaf) =>
    leaf.view instanceof KmindFileView
      ? leaf.view.file === file
      : leaf.getViewState().state?.file === file.path,
  );
  const leaf = existing ?? workspace.getLeaf(true);
  if (!existing) await openObsidianFileFrom(leaf, file, "map-link", { active: true });
  await workspace.revealLeaf(leaf);
  workspace.setActiveLeaf(leaf, { focus: true });

  const runtime = leaf.view instanceof KmindFileView ? await leaf.view.waitForRuntime(file) : null;
  if (!runtime) throw new Error(args.viewUnavailableMessage);

  if (target.nodeId !== undefined) {
    const docId = target.docId ?? runtime.app.getSnapshot().navigation.rootId ?? runtime.rootDocId;
    await runtime.app.dispatch("node.link.open", { docId, nodeId: target.nodeId });
  } else if (target.docId !== undefined) {
    await runtime.app.dispatch("submap.navigateTo", { docId: target.docId });
  }
}
