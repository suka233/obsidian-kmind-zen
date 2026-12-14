import { observeObsidianRoot, type ObsidianOpenAttempt } from "../host/obsidian/obsidian-open-diagnostic-context";
import { registerObsidianQuitSave } from "./obsidian-quit-save";
import { observeDiagnosticOperation, DocumentPackVersionError, projectProtectionError } from "@kmind/app";
import type { DocumentId, DocumentUrlChange, KmindApp, NodeRefResolver } from "@kmind/app";
import {
  KMIND_APP_MESSAGES,
  KMINDZ_PROJECT_HEADER_MAX_VERSION,
  createDevBuildFeature,
  createDocumentReplaceImportFeature,
  createDocumentSvgPackageExportFeature,
  createKmindApp,
  createNodeRefResolverForApp,
  createPublicAppCapabilities,
  parseKmindzProjectV3FromSvgText,
  registerFeatures,
  unsafeGetKmindAppInternal,
} from "@kmind/app";
import { createI18n, mergeMessagesByLocale } from "@kmind/i18n";
import { KMIND_REACT_MESSAGES } from "@kmind/editor-react";
import { Notice, type App, type TFile, type WorkspaceLeaf } from "obsidian";

import { createObsidianHostAdapter, type KmindPreviewBridge, type ObsidianExternalContext } from "../host/obsidian/create-obsidian-host-adapter";
import { ObsidianReadOnlyViewError } from "../host/obsidian/obsidian-read-only-view-error";
import { KMIND_OBSIDIAN_UI_MESSAGES } from "../i18n/messages";
import { resolveObsidianLocale } from "../i18n/ui-i18n";

import { commonFeaturePreset } from "./feature-presets";
import { createObsidianAppCapabilities } from "./obsidian-app-capabilities";
import { kmindZenObsidianLicenseStore } from "./license/license-store";
import { createObsidianFileSafetyFeature } from "./obsidian-file-safety-feature";
import { createObsidianNodeLinksFeature } from "./obsidian-node-links-feature";
import { viewerFeaturePreset } from "./obsidian-viewer-feature-preset";
import { ensureKmindZenViewModesDefaultsLoaded } from "./view-modes-defaults-store";
import { acquireObsidianEditLease, createObsidianViewerLease, type ObsidianEditLease } from "./obsidian-edit-lease";
import { registerObsidianSessionClose, waitForObsidianSessionClose } from "./obsidian-session-handoff";

export type ObsidianRuntime = {
  app: KmindApp;
  nodeRefResolver: NodeRefResolver;
  i18n: ReturnType<typeof createI18n>;
  rootDocId: DocumentId;
  preview: KmindPreviewBridge;
  writeLinkChanges(changes: readonly DocumentUrlChange[]): Promise<void>;
  dispose: () => void;
};

type ObsidianRuntimeArgs = { app: App; file: TFile; leaf: WorkspaceLeaf; viewer?: false; openAttempt?: ObsidianOpenAttempt };
type ObsidianViewerRuntimeArgs = {
  app: App;
  file: TFile;
  externalContext: ObsidianExternalContext;
  onViewError(message: string): void;
  onDiskUpdate(message: string | null): void;
};

export async function createObsidianRuntime(args: ObsidianRuntimeArgs): Promise<ObsidianRuntime> {
  return observeDiagnosticOperation("initialization", () => createObservedObsidianRuntime(args));
}
async function createObservedObsidianRuntime(args: ObsidianRuntimeArgs): Promise<ObsidianRuntime> {
  await waitForObsidianSessionClose(args.app.vault, args.file);
  const editLease = await acquireObsidianEditLease(args.file);
  try {
    return await createLeasedObsidianRuntime(args, editLease);
  } catch (error) {
    // Nothing of this runtime was written; the next view may edit at once.
    try { editLease.release(); }
    catch (cleanup) { throw new AggregateError([cleanup], "Opening the project and releasing its edit lease failed.", { cause: error }); }
    throw error;
  }
}

export function createObsidianViewerRuntime(args: ObsidianViewerRuntimeArgs): Promise<ObsidianRuntime> {
  return observeDiagnosticOperation("initialization", () =>
    createLeasedObsidianRuntime({ ...args, viewer: true }, createObsidianViewerLease()),
  );
}

async function createLeasedObsidianRuntime(
  args: ObsidianRuntimeArgs | (ObsidianViewerRuntimeArgs & { viewer: true }),
  editLease: ObsidianEditLease,
): Promise<ObsidianRuntime> {
  const attempt = args.viewer ? undefined : args.openAttempt;
  const file = attempt?.context.files.svg;
  // The store loads this same text; only the failed view checks the original binary SHA-256.
  if (file) file.source = "open";
  const existingText = await observeDiagnosticOperation("read", () => args.app.vault.read(args.file)).catch(error => {
    if (file) file.status = error?.code === "ENOENT" ? "missing" : "read-failed";
    throw error;
  });
  if (file) {
    file.status = "read";
    file.size = args.file.stat.size;
  }
  let parseError: unknown;
  let version: number | undefined;
  const existingPayload = existingText ? parseKmindzProjectV3FromSvgText(existingText, {
    onParseError(error) { parseError = error; },
    onHeaderVersion(value) { version = value; },
  }) : null;
  if (!existingPayload) {
    if (attempt) attempt.versions = { containerVersion: version ?? null };
    const tooNew = version !== undefined && version > KMINDZ_PROJECT_HEADER_MAX_VERSION;
    if (file) file.classification = tooNew ? "too-new" : "unparseable";
    return observeDiagnosticOperation("container", async () => {
      if (tooNew) throw new DocumentPackVersionError("kmindz-header-too-new", version!, `The .kmindz header version ${version} is newer than this version supports.`);
      throw Object.assign(new Error("Invalid kmindz project file: missing/invalid payload.", { cause: parseError }), { code: "invalid-kmindz" });
    });
  }
  if (file) file.classification = "parseable";
  const rootDocId = existingPayload.header.rootDocId.trim() as DocumentId;
  if (attempt) {
    attempt.versions = { containerVersion: existingPayload.header.version };
    observeObsidianRoot(attempt, rootDocId);
  }

  const { host: adapterHost, preview, lifecycle } = createObsidianHostAdapter({
    app: args.app,
    file: args.file,
    externalContext: args.viewer ? args.externalContext : {
      hoverParent: args.leaf,
      getDocument: () => args.leaf.view.containerEl.ownerDocument,
      getLeaf: () => args.leaf,
    },
    editLease,
    openingText: existingText,
    ...(attempt ? { openAttempt: attempt } : {}),
    viewer: args.viewer ? true : undefined,
  });
  const host = args.viewer ? {
    ...adapterHost,
    ports: {
      ...adapterHost.ports,
      // Each embed has its own navigation and camera, independent of the editor's workspace state.
      storage: undefined,
      dialog: {
        alert: async (message: string) => args.onViewError(message),
        async confirm() { throw new ObsidianReadOnlyViewError(); },
        async prompt() { throw new ObsidianReadOnlyViewError(); },
      },
    },
  } : adapterHost;
  const mergedMessages = mergeMessagesByLocale(KMIND_APP_MESSAGES, KMIND_REACT_MESSAGES, KMIND_OBSIDIAN_UI_MESSAGES);
  const i18n = createI18n({
    locale: resolveObsidianLocale(),
    fallbackLocale: "zh-CN",
    messagesByLocale: mergedMessages,
  });

  if (!args.viewer) await ensureKmindZenViewModesDefaultsLoaded(args.app);

  await observeDiagnosticOperation("integrity", async () => {
    if (!await host.ports.documents.get(rootDocId)) {
      throw projectProtectionError("project-root-missing", "Invalid kmindz project file: root document is missing. Keep the original file and use recovery inspection.");
    }
  }, { containerVersion: existingPayload.header.version });

  const app = createKmindApp({
    host,
    i18n,
    capabilities: args.viewer
      ? createPublicAppCapabilities({ whiteboardEnabled: false })
      : createObsidianAppCapabilities(kmindZenObsidianLicenseStore.getSnapshot()),
    runtimeInfo: {
      productName: "KMind Zen",
      host: host.id,
      appVersion: __KMIND_ZEN_APP_VERSION__,
      coreVersion: __KMIND_ZEN_CORE_VERSION__,
      websiteUrl: __KMIND_ZEN_WEBSITE_URL__,
    },
  });
  const nodeRefResolver = createNodeRefResolverForApp(app);

  let disposeFeatures: Awaited<ReturnType<typeof registerFeatures>> = () => {};
  try {
    disposeFeatures = await registerFeatures(app, [
      ...(args.viewer ? viewerFeaturePreset({ rootDocId }) : [
        ...(__KMIND_ZEN_DEV_BUILD_ID__ ? [createDevBuildFeature(__KMIND_ZEN_DEV_BUILD_ID__)] : []),
        ...commonFeaturePreset({ rootDocId }),
        createObsidianNodeLinksFeature({
          file: args.file,
          fileManager: args.app.fileManager,
          notify: (message) => { new Notice(message); },
        }),
        createDocumentSvgPackageExportFeature(),
        createDocumentReplaceImportFeature({
          checkpointBeforeImport: true,
          projectReplacement: "durable",
          confirmMessage: ({ i18n }: { i18n: { t: (key: string) => string } }) => i18n.t("obsidian.import.confirm.replace"),
        }),
      ]),
      createObsidianFileSafetyFeature({
        obsidianApp: args.app,
        file: args.file,
        editLease,
        prepareTakeover: lifecycle.prepareTakeover,
        viewer: args.viewer ? { onDiskUpdate: args.onDiskUpdate } : undefined,
      }),
    ]);
    await app.dispatch("document.switch", { id: rootDocId });
  } catch (error) {
    for (const cleanup of [() => lifecycle.beginClose(), () => disposeFeatures("initialization-failed"), () => nodeRefResolver.dispose(), () => preview.setHistoryExporter(null)]) {
      try { cleanup(); } catch { /* Preserve the original failure while releasing remaining owners. */ }
    }
    throw error;
  }

  let disposed = false;
  const disposeQuit = args.viewer ? null : registerObsidianQuitSave(args.app.workspace, app, lifecycle);
  return {
    app,
    nodeRefResolver,
    i18n,
    rootDocId,
    preview,
    writeLinkChanges: lifecycle.writeLinkChanges,
    dispose: () => {
      if (disposed) return;
      disposed = true;
      disposeQuit?.();
      lifecycle.beginClose();
      if (!args.viewer) {
        // Capture the registered autosave drain before feature teardown unregisters it.
        // Teardown synchronously enqueues any required disposal flush; the drain loops until stable.
        const pendingSaves = unsafeGetKmindAppInternal(app).waitForPendingProjectSaves();
        const closed = pendingSaves.then(() => lifecycle.whenWritesIdle());
        registerObsidianSessionClose(args.app.vault, args.file, closed);
        // The next view of this file edits only after this one's last save.
        editLease.release(closed);
      }
      try {
        preview.setHistoryExporter(null);
      } catch {
        // ignore
      }
      try {
        nodeRefResolver.dispose();
      } catch {
        // ignore
      }
      try {
        disposeFeatures();
      } catch {
        // ignore
      }
    },
  };
}
