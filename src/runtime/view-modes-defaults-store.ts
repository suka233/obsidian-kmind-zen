import type { ViewModesDefaultsStore } from "@kmind/app";
import {
  DEFAULT_WHITEBOARD_BLANK_INTERACTION_SETTINGS,
  DEFAULT_WHITEBOARD_TOOLBAR_WHEEL,
  normalizeBlankDoubleClickAction,
  normalizeWhiteboardBlankModifier,
  normalizeWhiteboardToolPreferences,
  normalizeWhiteboardToolbarWheel,
  normalizeWhiteboardUnselectedImageTarget,
  resolveWorkspacePresentationSnapshot,
  stringifyWhiteboardToolPreferences,
  type BlankDoubleClickAction,
  type WhiteboardBlankModifier,
  type WhiteboardToolPreferences,
  type WhiteboardToolbarWheel,
  type WhiteboardUnselectedImageTarget,
} from "@kmind/editor-react";
import { TFile, TFolder, type App } from "obsidian";

export type CanvasDragMode = "pan-first" | "select-first";
export type CanvasWheelBehavior = "auto" | "zoom" | "pan-with-modifier-zoom" | "disabled";

export type KmindZenViewModesDefaults = {
  zenMode: boolean;
  readOnly: boolean;
  showAddChildButton: boolean;
  showNodeMenuTrigger: boolean;
  imageCompressionEnabled: boolean;
  canvasDragMode: CanvasDragMode;
  wheelBehavior: CanvasWheelBehavior;
  /** The offer to switch a stored "zoom" to "auto" was made, or the wheel was chosen by hand (`useSwipeTipNotice`). */
  swipeTipShown: boolean;
  blankDoubleClickAction?: BlankDoubleClickAction | undefined;
  canvasInteractionTipShown: boolean;
  /** The whiteboard's blank-gesture modifier (phase-34.54; the settings UI comes in 34.55). */
  whiteboardModifier: WhiteboardBlankModifier;
  /** A plain box selection holding no node selects whiteboard elements (phase-34.54). */
  blankDragSelectsWhiteboard: boolean;
  /** Where an image pasted or dropped with nothing selected goes (phase-34.54). */
  unselectedImageTarget: WhiteboardUnselectedImageTarget;
  /** The wheel while the whiteboard toolbar is open (phase-34.55). */
  whiteboardToolbarWheel: WhiteboardToolbarWheel;
  /** The remembered whiteboard tool styles (phase-34.55); the editor reports them once a run of changes settles. */
  whiteboardToolPreferences: WhiteboardToolPreferences;
  interactiveGuideSeenVersion: number;
};

type StoredSettingsV1 = {
  schemaVersion: 1;
  updatedAt: number;
  viewModes: {
    zenMode: boolean;
    readOnly: boolean;
  };
  nodeEntryControls?: {
    showAddChildButton?: boolean | undefined;
    showNodeMenuTrigger?: boolean | undefined;
  } | undefined;
  imageCompression?: {
    enabled?: boolean | undefined;
  } | undefined;
  canvasInteraction?: {
    dragMode?: CanvasDragMode | undefined;
    wheelBehavior?: CanvasWheelBehavior | undefined;
    swipeTipShown?: boolean | undefined;
    blankDoubleClickAction?: BlankDoubleClickAction | undefined;
    tipShown?: boolean | undefined;
    whiteboardModifier?: WhiteboardBlankModifier | undefined;
    blankDragSelectsWhiteboard?: boolean | undefined;
    unselectedImageTarget?: WhiteboardUnselectedImageTarget | undefined;
    whiteboardToolbarWheel?: WhiteboardToolbarWheel | undefined;
  } | undefined;
  whiteboardToolPreferences?: WhiteboardToolPreferences | undefined;
  guide?: {
    interactiveGuideSeenVersion?: number | undefined;
  } | undefined;
};

const SETTINGS_DIR = ".kmind-zen";
const SETTINGS_PATH = `${SETTINGS_DIR}/settings.json`;
const LEGACY_DEFAULTS: KmindZenViewModesDefaults = {
  zenMode: false,
  readOnly: false,
  showAddChildButton: true,
  showNodeMenuTrigger: true,
  imageCompressionEnabled: true,
  canvasDragMode: "pan-first",
  // Without stored settings. Everyone who used the plugin before "auto" has a settings file (the canvas tip wrote it), and
  // a stored value is kept.
  wheelBehavior: "auto",
  swipeTipShown: false,
  canvasInteractionTipShown: false,
  whiteboardModifier: DEFAULT_WHITEBOARD_BLANK_INTERACTION_SETTINGS.modifier,
  blankDragSelectsWhiteboard: DEFAULT_WHITEBOARD_BLANK_INTERACTION_SETTINGS.marqueeSelectsWhiteboard,
  unselectedImageTarget: DEFAULT_WHITEBOARD_BLANK_INTERACTION_SETTINGS.unselectedImageTarget,
  whiteboardToolbarWheel: DEFAULT_WHITEBOARD_TOOLBAR_WHEEL,
  whiteboardToolPreferences: {},
  interactiveGuideSeenVersion: 0,
};
const FRESH_DEFAULTS: KmindZenViewModesDefaults = {
  ...LEGACY_DEFAULTS,
  canvasDragMode: "select-first",
  canvasInteractionTipShown: true,
};

let current: KmindZenViewModesDefaults = { ...LEGACY_DEFAULTS };
const listeners = new Set<() => void>();
let loadPromise: Promise<void> | null = null;

function emit() {
  for (const listener of listeners) listener();
}

export function normalizeCanvasWheelBehavior(value: unknown): CanvasWheelBehavior {
  return value === "auto" || value === "pan-with-modifier-zoom" || value === "disabled" || value === "zoom" ? value : "zoom";
}

function parse(text: string): KmindZenViewModesDefaults | null {
  try {
    const parsed = JSON.parse(text) as Partial<StoredSettingsV1> | null;
    if (!parsed || parsed.schemaVersion !== 1) return null;
    const viewModes = parsed.viewModes as Partial<Pick<KmindZenViewModesDefaults, "zenMode" | "readOnly">> | null | undefined;
    const nodeEntryControls =
      parsed.nodeEntryControls as Partial<Pick<KmindZenViewModesDefaults, "showAddChildButton" | "showNodeMenuTrigger">> | null | undefined;
    const imageCompression = parsed.imageCompression as { enabled?: unknown } | null | undefined;
    const canvasInteraction = parsed.canvasInteraction as {
      dragMode?: unknown;
      wheelBehavior?: unknown;
      swipeTipShown?: unknown;
      blankDoubleClickAction?: unknown;
      tipShown?: unknown;
      whiteboardModifier?: unknown;
      blankDragSelectsWhiteboard?: unknown;
      unselectedImageTarget?: unknown;
      whiteboardToolbarWheel?: unknown;
    } | null | undefined;
    const guide = parsed.guide as { interactiveGuideSeenVersion?: unknown } | null | undefined;
    const canvasDragMode = canvasInteraction?.dragMode === "pan-first" || canvasInteraction?.dragMode === "select-first"
      ? canvasInteraction.dragMode
      : LEGACY_DEFAULTS.canvasDragMode;
    const wheelBehavior = normalizeCanvasWheelBehavior(canvasInteraction?.wheelBehavior);
    return {
      zenMode: typeof viewModes?.zenMode === "boolean" ? viewModes.zenMode : LEGACY_DEFAULTS.zenMode,
      readOnly: typeof viewModes?.readOnly === "boolean" ? viewModes.readOnly : LEGACY_DEFAULTS.readOnly,
      showAddChildButton: typeof nodeEntryControls?.showAddChildButton === "boolean" ? nodeEntryControls.showAddChildButton : LEGACY_DEFAULTS.showAddChildButton,
      showNodeMenuTrigger: typeof nodeEntryControls?.showNodeMenuTrigger === "boolean" ? nodeEntryControls.showNodeMenuTrigger : LEGACY_DEFAULTS.showNodeMenuTrigger,
      imageCompressionEnabled: typeof imageCompression?.enabled === "boolean" ? imageCompression.enabled : LEGACY_DEFAULTS.imageCompressionEnabled,
      canvasDragMode,
      wheelBehavior,
      swipeTipShown: canvasInteraction?.swipeTipShown === true,
      blankDoubleClickAction: normalizeBlankDoubleClickAction(canvasInteraction?.blankDoubleClickAction),
      canvasInteractionTipShown: typeof canvasInteraction?.tipShown === "boolean" ? canvasInteraction.tipShown : false,
      whiteboardModifier: normalizeWhiteboardBlankModifier(canvasInteraction?.whiteboardModifier) ?? LEGACY_DEFAULTS.whiteboardModifier,
      blankDragSelectsWhiteboard: typeof canvasInteraction?.blankDragSelectsWhiteboard === "boolean"
        ? canvasInteraction.blankDragSelectsWhiteboard
        : LEGACY_DEFAULTS.blankDragSelectsWhiteboard,
      unselectedImageTarget: normalizeWhiteboardUnselectedImageTarget(canvasInteraction?.unselectedImageTarget) ?? LEGACY_DEFAULTS.unselectedImageTarget,
      whiteboardToolbarWheel: normalizeWhiteboardToolbarWheel(canvasInteraction?.whiteboardToolbarWheel) ?? LEGACY_DEFAULTS.whiteboardToolbarWheel,
      whiteboardToolPreferences: normalizeWhiteboardToolPreferences((parsed as { whiteboardToolPreferences?: unknown }).whiteboardToolPreferences),
      interactiveGuideSeenVersion: typeof guide?.interactiveGuideSeenVersion === "number" && Number.isFinite(guide.interactiveGuideSeenVersion)
        ? Math.max(0, Math.floor(guide.interactiveGuideSeenVersion))
        : LEGACY_DEFAULTS.interactiveGuideSeenVersion,
    };
  } catch {
    return null;
  }
}

function hasExistingKmindFiles(app: App): boolean {
  try {
    return app.vault.getFiles().some((file) => file.extension === "kmindz");
  } catch {
    return true;
  }
}

async function ensureFolder(app: App, path: string): Promise<void> {
  const normalized = String(path ?? "").replace(/\\/g, "/").replace(/^\/+|\/+$/g, "");
  if (!normalized) return;
  const existing = app.vault.getAbstractFileByPath(normalized);
  if (existing instanceof TFile) throw new Error(`Cannot create folder "${normalized}": a file exists at that path.`);
  if (existing) return;
  try {
    await app.vault.createFolder(normalized);
  } catch (error) {
    const created = app.vault.getAbstractFileByPath(normalized);
    if (created instanceof TFolder) return;
    if (created instanceof TFile) throw new Error(`Cannot create folder "${normalized}": a file exists at that path.`);
    const message = error instanceof Error ? error.message : String(error);
    if (/folder already exists/i.test(message)) return;
    throw error;
  }
}

async function ensureDir(app: App, path: string): Promise<void> {
  const normalized = String(path ?? "").replace(/\\/g, "/").replace(/^\/+|\/+$/g, "");
  if (!normalized) return;
  const parts = normalized.split("/").filter(Boolean);
  let currentPath = "";
  for (const part of parts) {
    currentPath = currentPath ? `${currentPath}/${part}` : part;
    // eslint-disable-next-line no-await-in-loop
    await ensureFolder(app, currentPath);
  }
}

async function persist(app: App, next: KmindZenViewModesDefaults) {
  const payload: StoredSettingsV1 = {
    schemaVersion: 1,
    updatedAt: Date.now(),
    viewModes: {
      zenMode: next.zenMode,
      readOnly: next.readOnly,
    },
    nodeEntryControls: {
      showAddChildButton: next.showAddChildButton,
      showNodeMenuTrigger: next.showNodeMenuTrigger,
    },
    imageCompression: {
      enabled: next.imageCompressionEnabled,
    },
    canvasInteraction: {
      dragMode: next.canvasDragMode,
      wheelBehavior: next.wheelBehavior,
      swipeTipShown: next.swipeTipShown,
      blankDoubleClickAction: next.blankDoubleClickAction,
      tipShown: next.canvasInteractionTipShown,
      whiteboardModifier: next.whiteboardModifier,
      blankDragSelectsWhiteboard: next.blankDragSelectsWhiteboard,
      unselectedImageTarget: next.unselectedImageTarget,
      whiteboardToolbarWheel: next.whiteboardToolbarWheel,
    },
    whiteboardToolPreferences: next.whiteboardToolPreferences,
    guide: {
      interactiveGuideSeenVersion: next.interactiveGuideSeenVersion,
    },
  };
  await ensureDir(app, SETTINGS_DIR);
  await app.vault.adapter.write(SETTINGS_PATH, JSON.stringify(payload, null, 2));
}

async function loadOnce(app: App): Promise<void> {
  await ensureDir(app, SETTINGS_DIR);

  const exists = await app.vault.adapter.exists(SETTINGS_PATH).catch(() => false);
  if (!exists) {
    current = hasExistingKmindFiles(app) ? { ...LEGACY_DEFAULTS } : { ...FRESH_DEFAULTS };
    emit();
    return;
  }

  const text = await app.vault.adapter.read(SETTINGS_PATH).catch(() => "");
  if (!text) return;

  const parsed = parse(text);
  if (!parsed) return;

  current = parsed;
  emit();
}

export const kmindZenViewModesDefaultsStore: ViewModesDefaultsStore & {
  subscribe: (listener: () => void) => () => void;
  load: (app: App) => Promise<void>;
  set: (app: App, next: Partial<KmindZenViewModesDefaults>) => Promise<void>;
  getState: () => KmindZenViewModesDefaults;
  shouldShowCanvasInteractionTip: () => boolean;
  markCanvasInteractionTipShown: (app: App) => Promise<void>;
} = {
  get: () => current,
  getState: () => current,
  subscribe: (listener) => {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
  load: async (app) => {
    if (!loadPromise) {
      loadPromise = loadOnce(app).catch((error) => {
        console.error("[kmind-zen] load settings failed:", error);
      });
    }
    await loadPromise;
  },
  set: async (app, next) => {
    const resolved: KmindZenViewModesDefaults = {
      zenMode: typeof next.zenMode === "boolean" ? next.zenMode : current.zenMode,
      readOnly: typeof next.readOnly === "boolean" ? next.readOnly : current.readOnly,
      showAddChildButton: typeof next.showAddChildButton === "boolean" ? next.showAddChildButton : current.showAddChildButton,
      showNodeMenuTrigger: typeof next.showNodeMenuTrigger === "boolean" ? next.showNodeMenuTrigger : current.showNodeMenuTrigger,
      imageCompressionEnabled: typeof next.imageCompressionEnabled === "boolean" ? next.imageCompressionEnabled : current.imageCompressionEnabled,
      canvasDragMode: next.canvasDragMode === "pan-first" || next.canvasDragMode === "select-first" ? next.canvasDragMode : current.canvasDragMode,
      wheelBehavior: normalizeCanvasWheelBehavior(next.wheelBehavior ?? current.wheelBehavior),
      swipeTipShown: next.swipeTipShown ?? current.swipeTipShown,
      blankDoubleClickAction: Object.hasOwn(next, "blankDoubleClickAction")
        ? normalizeBlankDoubleClickAction(next.blankDoubleClickAction) : current.blankDoubleClickAction,
      canvasInteractionTipShown: typeof next.canvasInteractionTipShown === "boolean" ? next.canvasInteractionTipShown : current.canvasInteractionTipShown,
      whiteboardModifier: normalizeWhiteboardBlankModifier(next.whiteboardModifier) ?? current.whiteboardModifier,
      blankDragSelectsWhiteboard: typeof next.blankDragSelectsWhiteboard === "boolean" ? next.blankDragSelectsWhiteboard : current.blankDragSelectsWhiteboard,
      unselectedImageTarget: normalizeWhiteboardUnselectedImageTarget(next.unselectedImageTarget) ?? current.unselectedImageTarget,
      whiteboardToolbarWheel: normalizeWhiteboardToolbarWheel(next.whiteboardToolbarWheel) ?? current.whiteboardToolbarWheel,
      whiteboardToolPreferences: next.whiteboardToolPreferences
        ? normalizeWhiteboardToolPreferences(next.whiteboardToolPreferences)
        : current.whiteboardToolPreferences,
      interactiveGuideSeenVersion: typeof next.interactiveGuideSeenVersion === "number" && Number.isFinite(next.interactiveGuideSeenVersion)
        ? Math.max(0, Math.floor(next.interactiveGuideSeenVersion))
        : current.interactiveGuideSeenVersion,
    };
    if (
      resolved.zenMode === current.zenMode
      && resolved.readOnly === current.readOnly
      && resolved.showAddChildButton === current.showAddChildButton
      && resolved.showNodeMenuTrigger === current.showNodeMenuTrigger
      && resolved.imageCompressionEnabled === current.imageCompressionEnabled
      && resolved.canvasDragMode === current.canvasDragMode
      && resolved.wheelBehavior === current.wheelBehavior
      && resolved.swipeTipShown === current.swipeTipShown
      && resolved.blankDoubleClickAction === current.blankDoubleClickAction
      && resolved.canvasInteractionTipShown === current.canvasInteractionTipShown
      && resolved.whiteboardModifier === current.whiteboardModifier
      && resolved.blankDragSelectsWhiteboard === current.blankDragSelectsWhiteboard
      && resolved.unselectedImageTarget === current.unselectedImageTarget
      && resolved.whiteboardToolbarWheel === current.whiteboardToolbarWheel
      && stringifyWhiteboardToolPreferences(resolved.whiteboardToolPreferences) === stringifyWhiteboardToolPreferences(current.whiteboardToolPreferences)
      && resolved.interactiveGuideSeenVersion === current.interactiveGuideSeenVersion
    ) {
      return;
    }
    current = resolved;
    emit();
    try {
      await persist(app, resolved);
    } catch (error) {
      console.error("[kmind-zen] save settings failed:", error);
    }
  },
  // The tip says to switch the drag mode and to hold Space (a mouse's and a keyboard's): a touch phone is not shown it, and it is not
  // recorded as seen there (the caller records it only after showing it), so a desktop shows it once.
  shouldShowCanvasInteractionTip: () => !resolveWorkspacePresentationSnapshot().touchPhone && current.canvasDragMode === "pan-first" && !current.canvasInteractionTipShown,
  markCanvasInteractionTipShown: async (app) => {
    await kmindZenViewModesDefaultsStore.set(app, { canvasInteractionTipShown: true });
  },
};

export async function ensureKmindZenViewModesDefaultsLoaded(app: App): Promise<void> {
  await kmindZenViewModesDefaultsStore.load(app);
}
