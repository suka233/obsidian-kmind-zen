import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { createRoot, type Root } from "react-dom/client";
import { Component, setIcon, type HoverParent, type HoverPopover, type TFile } from "obsidian";

import { describeLegacyMigrationRefusal, describeWhiteboardReadFailure, describeWithheldWhiteboard, resolveProjectBackgroundColorFromDoc } from "@kmind/app";
import { useMirrorViewModel } from "@kmind/app-react";
import {
  I18nProvider,
  KMIND_PERFORMANCE_CONFIG,
  KMIND_WHITEBOARD_VIEW_ONLY,
  KmindHostSurfaceErrorBoundary,
  MindMapCanvas,
  createMindMapSharedResources,
  resolveMindMapEditorPerformanceOptions,
  type MindMapCanvasApi,
} from "@kmind/editor-react";

import { parseObsidianMapEmbedSubpath, type ObsidianMapTarget } from "../host/obsidian/obsidian-map-address";
import { createObsidianUiI18n } from "../i18n/ui-i18n";
import { createObsidianViewerRuntime, type ObsidianRuntime } from "../runtime/create-obsidian-runtime";
import { observeObsidianRichTextVaultLinks } from "../ui/obsidian-rich-text-vault-links";
import { KMIND_FILE_VIEW_ICON, openObsidianMap } from "../views/kmind-file-view";
import { readObsidianEmbedDimensions } from "./obsidian-embed-dimensions";
import type { ObsidianEmbedContext } from "./obsidian-embed-registry";
import { prepareObsidianEmbedTarget } from "./obsidian-embed-target";

const STYLE_ID = "kmind-zen-embed-styles";

function ensureEmbedStyles(doc: Document): void {
  if (doc.getElementById(STYLE_ID)) return;
  const style = doc.createElement("style");
  style.id = STYLE_ID;
  style.textContent = `
    .kmind-zen-embed__frame {
      display: flex;
      flex-direction: column;
      max-width: 100%;
      box-sizing: border-box;
      overflow: hidden;
      border: var(--border-width, 1px) solid var(--background-modifier-border);
      border-radius: var(--radius-m);
      color: var(--text-normal);
      background: var(--background-primary);
      transition: border-color var(--anim-duration-fast, 100ms) var(--anim-motion-smooth, ease);
      --km-ui-bg: var(--background-primary);
      --km-ui-panel: var(--background-secondary);
      --km-ui-text: var(--text-normal);
      --km-ui-muted: var(--text-muted);
      --km-ui-border: var(--background-modifier-border);
    }
    .kmind-zen-embed__frame:hover,
    .kmind-zen-embed__frame:focus-within { border-color: var(--background-modifier-border-hover); }
    .kmind-zen-embed__body {
      flex: 1 1 auto;
      min-height: 0;
      position: relative;
    }
    .kmind-zen-embed__canvas { width: 100%; height: 100%; }

    .kmind-zen-embed__actions {
      position: absolute;
      top: var(--size-2-3);
      right: var(--size-2-3);
      z-index: 10;
      display: flex;
      gap: var(--size-2-1);
      padding: var(--size-2-1);
      border: var(--border-width, 1px) solid var(--background-modifier-border);
      border-radius: var(--radius-m);
      background: var(--background-primary);
      box-shadow: var(--shadow-s);
      opacity: 0;
      transform: translateY(calc(-1 * var(--size-2-1)));
      pointer-events: none;
      transition:
        opacity var(--anim-duration-fast, 100ms) var(--anim-motion-smooth, ease),
        transform var(--anim-duration-fast, 100ms) var(--anim-motion-smooth, ease);
    }
    .kmind-zen-embed__frame:hover .kmind-zen-embed__actions,
    .kmind-zen-embed__frame:focus-within .kmind-zen-embed__actions {
      opacity: 1;
      transform: none;
      pointer-events: auto;
    }
    @media (hover: none) {
      .kmind-zen-embed__actions { opacity: 1; transform: none; pointer-events: auto; }
    }
    .kmind-zen-embed__frame .kmind-zen-embed__action,
    .kmind-zen-embed__frame .kmind-zen-embed__notice-close {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      box-sizing: border-box;
      width: auto;
      height: auto;
      margin: 0;
      padding: var(--size-2-3);
      border: 0;
      border-radius: var(--radius-s);
      background: transparent;
      box-shadow: none;
      color: var(--text-muted);
      cursor: var(--cursor);
      --icon-size: var(--icon-s);
      --icon-stroke: var(--icon-s-stroke-width);
      transition: background-color var(--anim-duration-fast, 100ms) var(--anim-motion-smooth, ease), color var(--anim-duration-fast, 100ms) var(--anim-motion-smooth, ease);
    }
    .kmind-zen-embed__frame .kmind-zen-embed__action:hover,
    .kmind-zen-embed__frame .kmind-zen-embed__notice-close:hover {
      background: var(--background-modifier-hover);
      box-shadow: none;
      color: var(--text-normal);
    }
    .kmind-zen-embed__frame .kmind-zen-embed__action:active,
    .kmind-zen-embed__frame .kmind-zen-embed__notice-close:active {
      background: var(--background-modifier-active-hover);
      box-shadow: none;
    }
    .kmind-zen-embed__frame .kmind-zen-embed__action:focus-visible,
    .kmind-zen-embed__frame .kmind-zen-embed__notice-close:focus-visible {
      outline: none;
      box-shadow: 0 0 0 2px var(--interactive-accent);
      color: var(--text-normal);
    }
    .kmind-zen-embed__icon { display: inline-flex; flex: none; }

    .kmind-zen-embed__loading {
      flex: 1 1 auto;
      min-height: 0;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: var(--size-4-2);
      padding: var(--size-4-4);
      background: var(--background-primary-alt);
      color: var(--text-muted);
      font-family: var(--font-interface);
      font-size: var(--font-ui-small);
    }
    .kmind-zen-embed__loading-icon {
      color: var(--text-faint);
      --icon-size: var(--icon-xl);
      --icon-stroke: var(--icon-xl-stroke-width);
      animation: kmind-zen-embed-breathe 1.6s ease-in-out infinite;
    }
    @keyframes kmind-zen-embed-breathe {
      0%, 100% { opacity: 0.35; }
      50% { opacity: 0.9; }
    }

    .kmind-zen-embed__frame:has(> .kmind-zen-embed__callout--warning) { --km-embed-tone: var(--color-orange-rgb); }
    .kmind-zen-embed__frame:has(> .kmind-zen-embed__callout--error) { --km-embed-tone: var(--color-red-rgb); }
    .kmind-zen-embed__frame:has(> .kmind-zen-embed__callout) {
      height: auto !important;
      border-color: rgba(var(--km-embed-tone), 0.35);
    }
    .kmind-zen-embed__callout {
      display: flex;
      align-items: flex-start;
      gap: var(--size-4-2);
      padding: var(--size-4-3) var(--size-4-4);
      background: rgba(var(--km-embed-tone), 0.08);
      color: var(--text-normal);
      font-family: var(--font-interface);
      font-size: var(--font-ui-small);
      line-height: var(--line-height-normal);
      overflow-wrap: anywhere;
    }
    .kmind-zen-embed__callout-icon {
      color: rgb(var(--km-embed-tone));
      margin-top: 1px;
      --icon-size: var(--icon-m);
      --icon-stroke: var(--icon-m-stroke-width);
    }

    .kmind-zen-embed__notice {
      flex: 0 0 auto;
      display: flex;
      align-items: flex-start;
      gap: var(--size-2-3);
      padding: var(--size-2-3) var(--size-4-3);
      border-top: var(--border-width, 1px) solid var(--background-modifier-border);
      background: var(--background-secondary);
      color: var(--text-muted);
      font-family: var(--font-interface);
      font-size: var(--font-ui-smaller);
      line-height: var(--line-height-tight);
      overflow-wrap: anywhere;
      --icon-size: var(--icon-s);
      --icon-stroke: var(--icon-s-stroke-width);
    }
    .kmind-zen-embed__notice-icon { margin-top: 1px; }
    .kmind-zen-embed__notice-text { flex: 1 1 auto; min-width: 0; }
    .kmind-zen-embed__notice--error {
      background: rgba(var(--color-red-rgb), 0.08);
      border-top-color: rgba(var(--color-red-rgb), 0.3);
      color: var(--text-normal);
    }
    .kmind-zen-embed__notice--error .kmind-zen-embed__notice-icon { color: var(--text-error); }
    .kmind-zen-embed__frame .kmind-zen-embed__notice-close {
      flex: none;
      margin: calc(-1 * var(--size-2-2)) calc(-1 * var(--size-2-2)) calc(-1 * var(--size-2-2)) 0;
      padding: var(--size-2-2);
    }

    @media (prefers-reduced-motion: reduce) {
      .kmind-zen-embed__frame,
      .kmind-zen-embed__actions,
      .kmind-zen-embed__action,
      .kmind-zen-embed__notice-close { transition: none; }
      .kmind-zen-embed__loading-icon { animation: none; opacity: 0.6; }
    }
    @media print {
      .kmind-zen-embed__actions { display: none; }
    }
  `;
  doc.head.appendChild(style);
}

export class KmindObsidianEmbed extends Component implements HoverParent {
  hoverPopover: HoverPopover | null = null;
  private mount: { element: HTMLElement; root: Root } | null = null;

  constructor(private context: ObsidianEmbedContext, private file: TFile, private subpath: string) {
    super();
  }

  loadFile(): void {
    if (this.mount) return;
    const { containerEl } = this.context;
    const doc = containerEl.ownerDocument;
    ensureEmbedStyles(doc);
    const element = doc.createElement("div");
    containerEl.appendChild(element);
    const root = createRoot(element);
    this.mount = { root, element };
    root.render(<KmindEmbedApp context={this.context} file={this.file} subpath={this.subpath} hoverParent={this} />);
  }

  override onunload(): void {
    this.mount?.root.unmount();
    this.mount?.element.remove();
    this.mount = null;
  }
}

type Translate = ObsidianRuntime["i18n"]["t"];

function describeLoadError(t: Translate, error: unknown): string {
  return describeWhiteboardReadFailure(t, error) ?? describeLegacyMigrationRefusal(t, error)
    ?? (error instanceof Error ? error.message : String(error));
}

function EmbedIcon({ name, className }: { name: string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    if (ref.current) setIcon(ref.current, name);
  }, [name]);
  return <span ref={ref} className={className ? `kmind-zen-embed__icon ${className}` : "kmind-zen-embed__icon"} aria-hidden="true" />;
}

type EmbedStatusKind = "loading" | "warning" | "error";

/** Loading keeps the frame's final size; a warning or an error is a compact callout (the frame shrinks to it). */
function EmbedStatus({ kind, text }: { kind: EmbedStatusKind; text: string }) {
  if (kind === "loading") {
    return (
      <div className="kmind-zen-embed__loading" role="status">
        <EmbedIcon name={KMIND_FILE_VIEW_ICON} className="kmind-zen-embed__loading-icon" />
        <span>{text}</span>
      </div>
    );
  }
  return (
    <div className={`kmind-zen-embed__callout kmind-zen-embed__callout--${kind}`} role="alert">
      <EmbedIcon name={kind === "error" ? "lucide-alert-circle" : "lucide-alert-triangle"} className="kmind-zen-embed__callout-icon" />
      <div>{text}</div>
    </div>
  );
}

function KmindEmbedApp({ context, file, subpath, hoverParent }: {
  context: ObsidianEmbedContext;
  file: TFile;
  subpath: string;
  hoverParent: HoverParent;
}) {
  const { app, containerEl } = context;
  const frameRef = useRef<HTMLDivElement>(null);
  const { t } = useMemo(createObsidianUiI18n, []);
  const target = useMemo(() => parseObsidianMapEmbedSubpath(subpath), [subpath]);
  const [dimensions, setDimensions] = useState(() => readObsidianEmbedDimensions(containerEl));
  const [activated, setActivated] = useState(false);
  const [runtime, setRuntime] = useState<ObsidianRuntime | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [viewError, setViewError] = useState<string | null>(null);
  const [refreshVersion, setRefreshVersion] = useState(0);

  useEffect(() => {
    const win = containerEl.ownerDocument.defaultView;
    if (!win) return;
    const update = () => setDimensions(readObsidianEmbedDimensions(containerEl));
    const observer = new win.MutationObserver(update);
    observer.observe(containerEl, { attributes: true, attributeFilter: ["width", "height"] });
    update();
    return () => observer.disconnect();
  }, [containerEl]);

  useEffect(() => {
    const element = frameRef.current;
    const win = element?.ownerDocument.defaultView;
    if (!element || !win || !target) return;
    const observer = new win.IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      observer.disconnect();
      setActivated(true);
    }, { rootMargin: "280px" });
    observer.observe(element);
    return () => observer.disconnect();
  }, [target]);

  useEffect(() => {
    if (!activated) return;
    let disposed = false;
    let created: ObsidianRuntime | null = null;
    const onViewError = (message: string) => { if (!disposed) setViewError(message); };
    void createObsidianViewerRuntime({
      app,
      file,
      externalContext: {
        hoverParent,
        getDocument: () => containerEl.ownerDocument,
        getLeaf: () => null,
        onLinkError: onViewError,
      },
      onViewError,
      onDiskUpdate(message) {
        if (disposed) return;
        setError(message);
        if (message === null) setRefreshVersion((version) => version + 1);
      },
    }).then((result) => {
      if (disposed) {
        result.dispose();
        return;
      }
      created = result;
      setRuntime(result);
    }, (failure: unknown) => {
      if (!disposed) setError(describeLoadError(t, failure));
    });
    return () => {
      disposed = true;
      created?.dispose();
    };
  }, [activated, app, containerEl, file, hoverParent, t]);

  useEffect(() => {
    if (!runtime?.app.host.ports.external) return;
    return observeObsidianRichTextVaultLinks(containerEl, runtime.app.host.ports.external);
  }, [containerEl, runtime]);

  return (
    <div ref={frameRef} className="kmind-zen-embed__frame" style={dimensions}>
      {!target ? (
        <EmbedStatus kind="warning" text={t("obsidian.embed.invalidAddress")} />
      ) : error !== null ? (
        <EmbedStatus kind="error" text={t("obsidian.embed.loadFailed", { message: error })} />
      ) : runtime ? (
        <I18nProvider i18n={runtime.i18n}>
          <KmindHostSurfaceErrorBoundary resetKeys={[runtime, refreshVersion]}>
            <EmbedCanvas
              runtime={runtime}
              context={context}
              file={file}
              target={target}
              refreshVersion={refreshVersion}
              viewError={viewError}
              setViewError={setViewError}
            />
          </KmindHostSurfaceErrorBoundary>
        </I18nProvider>
      ) : (
        <EmbedStatus kind="loading" text={t("obsidian.embed.loading")} />
      )}
    </div>
  );
}

type TargetState = Awaited<ReturnType<typeof prepareObsidianEmbedTarget>> | "checking";

function EmbedCanvas({ runtime, context, file, target, refreshVersion, viewError, setViewError }: {
  runtime: ObsidianRuntime;
  context: ObsidianEmbedContext;
  file: TFile;
  target: ObsidianMapTarget;
  refreshVersion: number;
  viewError: string | null;
  setViewError(message: string | null): void;
}) {
  const { app, i18n: { t }, rootDocId } = runtime;
  const anchorDocId = target.docId ?? rootDocId;
  const snapshot = useSyncExternalStore(app.subscribe, app.getSnapshot, app.getSnapshot);
  const [targetState, setTargetState] = useState<TargetState>("checking");
  const canvasApiRef = useRef<MindMapCanvasApi | null>(null);
  const embedId = useId();
  const canvasGeneration = useRef(0);
  const sharedResources = useMemo(createMindMapSharedResources, []);
  useEffect(() => () => sharedResources.destroy(), [sharedResources]);

  useEffect(() => {
    let disposed = false;
    void prepareObsidianEmbedTarget(runtime, target).then((state) => {
      if (!disposed) setTargetState(state);
    }, (error: unknown) => {
      if (!disposed) setViewError(describeLoadError(t, error));
    });
    return () => { disposed = true; };
  }, [refreshVersion, runtime, setViewError, t, target]);

  const anchorIndex = snapshot.navigation.path.findIndex((entry) => entry.docId === anchorDocId);
  const activeId = snapshot.documents.activeId;
  const activeCore = snapshot.editor.activeCore;
  const core = targetState === "ready" && anchorIndex >= 0 && activeCore?.id === activeId ? activeCore : null;
  const nodeId = activeId === anchorDocId ? target.nodeId : undefined;
  const view = useMirrorViewModel(core, core?.getState().document ?? null, nodeId, refreshVersion);
  // The shared hook publishes its projection in an effect. Wait for that projection when returning to a node embed.
  const viewMatchesAddress = view.kind === "ready" && core && (nodeId
    ? view.core !== core && view.doc.roots[0] === nodeId
    : view.core === core);
  const viewCore = viewMatchesAddress ? view.core : null;
  // A reloaded submap can have the same document ID and a new Core revision sequence.
  // Its layout and scene runtime belong to this canvas instance.
  const canvasScopeId = useMemo(
    () => viewCore ? `${viewCore.id}:embed:${embedId}:${++canvasGeneration.current}` : null,
    [embedId, viewCore],
  );
  const activeNodeCount = useMemo(() => viewMatchesAddress ? Object.keys(view.doc.nodes).length : 0, [view, viewMatchesAddress]);
  const performance = useMemo(
    () => resolveMindMapEditorPerformanceOptions({ activeNodeCount, config: KMIND_PERFORMANCE_CONFIG.mindMap }),
    [activeNodeCount],
  );
  const win = context.containerEl.ownerDocument.defaultView;
  useEffect(() => {
    if (!viewCore || !win) return;
    const timer = win.setTimeout(() => canvasApiRef.current?.fitView(), 120);
    return () => win.clearTimeout(timer);
  }, [viewCore, win]);

  if (targetState === "missing-submap") return <EmbedStatus kind="warning" text={t("obsidian.embed.missingSubmap")} />;
  if (targetState === "missing-node" || view.kind === "missing-node") return <EmbedStatus kind="warning" text={t("obsidian.embed.missingNode")} />;
  if (!viewCore || !canvasScopeId) {
    return viewError
      ? <EmbedStatus kind="error" text={t("obsidian.embed.loadFailed", { message: viewError })} />
      : <EmbedStatus kind="loading" text={t("obsidian.embed.loading")} />;
  }

  const rootDoc = snapshot.documents.items.find((record) => record.id === rootDocId)?.doc;
  const withheld = activeId && Object.hasOwn(snapshot.documents.withheld, activeId) ? snapshot.documents.withheld[activeId] : null;
  const withheldText = withheld ? describeWithheldWhiteboard(t, withheld) : null;
  const ports = app.host.ports;
  const run = (action: () => Promise<void>) => {
    setViewError(null);
    void action().catch((error: unknown) => setViewError(describeLoadError(t, error)));
  };

  return (
    <>
      <div className="kmind-zen-embed__body">
        <MindMapCanvas
          key={canvasScopeId}
          webViewCompatibilityHost="obsidian"
          canvasApiRef={canvasApiRef}
          className="kmind-zen-embed__canvas"
          core={viewCore}
          documentId={canvasScopeId}
          initialSelection="none"
          sharedResources={sharedResources}
          performance={performance}
          backlinksIndex={snapshot.editor.backlinksIndex}
          dialog={ports.dialog}
          external={ports.external}
          assets={ports.assets}
          assetUrls={ports.assetUrls}
          layoutEngine={snapshot.editor.layoutEngine}
          layoutOptions={snapshot.editor.layoutOptions ?? undefined}
          nodeBodyLayout={snapshot.editor.nodeBodyLayout}
          canvasBackgroundColor={rootDoc ? resolveProjectBackgroundColorFromDoc(rootDoc) : null}
          canvasHeight="100%"
          editingLayoutMode="stable"
          dragGhostMode="light"
          nodeChrome={{
            showAddChildButton: false,
            showNodeMenuTrigger: false,
            showNodeWidthResizeHandle: false,
          }}
          interaction={{
            collapseToggleVisibility: "always",
            blankDoubleClickAction: "none",
            smartPaste: false,
            showDetachedRootHint: false,
            readOnly: true,
            whiteboard: KMIND_WHITEBOARD_VIEW_ONLY,
          }}
          submap={{
            canGoBack: snapshot.navigation.path.length > anchorIndex + 1,
            enterSubmap: (id) => run(() => app.dispatch("submap.enter", { nodeId: id })),
            backToParentMap: () => run(() => app.dispatch("submap.back")),
          }}
        />
        <div className="kmind-zen-embed__actions">
          <button
            type="button"
            className="kmind-zen-embed__action"
            aria-label={t("obsidian.embed.fit")}
            onClick={() => canvasApiRef.current?.fitView()}
          >
            <EmbedIcon name="lucide-maximize" />
          </button>
          <button
            type="button"
            className="kmind-zen-embed__action"
            aria-label={t("obsidian.embed.openSource")}
            onClick={() => run(() => openObsidianMap({
              workspace: context.app.workspace,
              file,
              target,
              viewUnavailableMessage: t("obsidian.mapAddress.viewUnavailable"),
            }))}
          >
            <EmbedIcon name="lucide-external-link" />
          </button>
        </div>
      </div>
      {viewError ? (
        <div className="kmind-zen-embed__notice kmind-zen-embed__notice--error" role="alert">
          <EmbedIcon name="lucide-alert-circle" className="kmind-zen-embed__notice-icon" />
          <div className="kmind-zen-embed__notice-text">{viewError}</div>
          <button type="button" className="kmind-zen-embed__notice-close" aria-label={t("kmind.common.close")} onClick={() => setViewError(null)}>
            <EmbedIcon name="lucide-x" />
          </button>
        </div>
      ) : null}
      {withheldText ? (
        <div className="kmind-zen-embed__notice" title={withheldText.detail}>
          <EmbedIcon name="lucide-eye-off" className="kmind-zen-embed__notice-icon" />
          <div className="kmind-zen-embed__notice-text">{withheldText.label}</div>
        </div>
      ) : null}
    </>
  );
}
