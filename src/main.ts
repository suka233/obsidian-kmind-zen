import { openObsidianFileFrom } from "./views/obsidian-diagnostic-entry";
import { Menu, Notice, Plugin, PluginSettingTab, Setting, TFile, TFolder, addIcon, type TAbstractFile } from "obsidian";

import onboardingCreateZh from "../public/onboarding/obsidian-create.zh-CN.webp?inline";
import onboardingCreateEn from "../public/onboarding/obsidian-create.en-US.webp?inline";
import onboardingLinkNoteZh from "../public/onboarding/obsidian-link-note.zh-CN.webp?inline";
import onboardingLinkNoteEn from "../public/onboarding/obsidian-link-note.en-US.webp?inline";
import onboardingEmbedMapZh from "../public/onboarding/obsidian-embed-map.zh-CN.webp?inline";
import onboardingEmbedMapEn from "../public/onboarding/obsidian-embed-map.en-US.webp?inline";
import onboardingViewModesZh from "../public/onboarding/obsidian-view-modes.zh-CN.webp?inline";
import onboardingViewModesEn from "../public/onboarding/obsidian-view-modes.en-US.webp?inline";
import onboardingWhiteboardZh from "../public/onboarding/obsidian-whiteboard.zh-CN.webp?inline";
import onboardingWhiteboardEn from "../public/onboarding/obsidian-whiteboard.en-US.webp?inline";
import onboardingZenZh from "../public/onboarding/obsidian-zen.zh-CN.webp?inline";
import onboardingZenEn from "../public/onboarding/obsidian-zen.en-US.webp?inline";
import rawIconSvg from "./assets/kmind-adjusted.svg?raw";
import { KmindObsidianEmbed } from "./embed/kmind-obsidian-embed";
import { registerObsidianMapEmbeds } from "./embed/obsidian-embed-registry";
import { createEmptyKmindzText, createKmindzTextFromDocument } from "./storage/kmindz-svg";
import { devReloadPluginNow, maybeReopenAfterDevReload, setupDevAutoReload } from "./runtime/dev-hot-reload";
import { ensureKmindZenViewModesDefaultsLoaded, kmindZenViewModesDefaultsStore, normalizeCanvasWheelBehavior } from "./runtime/view-modes-defaults-store";
import { ensureKmindZenObsidianKeymapOverridesLoaded, kmindZenObsidianKeymapOverridesStore } from "./runtime/keymap-overrides-store";
import { buildObsidianMapEmbedText, OBSIDIAN_COPY_MAP_EMBED_COMMAND_ID } from "./runtime/obsidian-node-links-feature";
import { KMIND_FILE_VIEW_ICON, KMIND_FILE_VIEW_ICON_SVG, VIEW_TYPE_KMIND, KmindFileView, openObsidianMap } from "./views/kmind-file-view";
import { createObsidianDialogPort } from "./host/obsidian/obsidian-dialog";
import { OBSIDIAN_MAP_PROTOCOL_ACTION, parseObsidianMapAddressParameters } from "./host/obsidian/obsidian-map-address";
import { createDocumentFromObsidianNote } from "./host/obsidian/obsidian-note-to-map";
import { OBSIDIAN_VAULT_LINK_HOVER_SOURCE } from "./host/obsidian/obsidian-vault-links";
import { recordObsidianSafetyRename } from "./host/obsidian/obsidian-safety-rename-links";
import { createObsidianProjectLinkStore } from "./host/obsidian/create-obsidian-host-adapter";
import { isObsidianMapPath } from "./host/obsidian/obsidian-renamed-link";
import { createObsidianFileMoveCollector, createObsidianLinkRenameHandler, readObsidianAlwaysUpdateLinks } from "./runtime/obsidian-link-rename";
import { bootstrapKmindZenObsidianLicense } from "./runtime/license/license-bootstrap";
import { formatKmindZenLicensePlanLabel } from "./runtime/license/license-plan-label";
import { kmindZenObsidianLicenseStore } from "./runtime/license/license-store";
import { apiActivateLicense, apiClaimTrial } from "./runtime/license/remote-license-api";
import { createObsidianUiI18n } from "./i18n/ui-i18n";
import { openKmindZenObsidianOnboardingModal, type GuideMediaByLocale, type GuideMediaLocale } from "./ui/obsidian-onboarding-modal";
import { openObsidianLicensePaywallModal } from "./ui/obsidian-license-paywall-modal";
import { mountObsidianShortcutSettingsSection } from "./ui/obsidian-shortcut-settings-section";
import {
  formatWhiteboardModifier,
  normalizeBlankDoubleClickAction,
  normalizeWhiteboardBlankModifier,
  normalizeWhiteboardToolbarWheel,
  normalizeWhiteboardUnselectedImageTarget,
  readWebViewRenderPreference,
  resolveWhiteboardShortcutPlatform,
  resolveWorkspacePresentationSnapshot,
  writeWebViewRenderPreference,
} from "@kmind/editor-react";
import { rethrowUnlessWhiteboardEditorUncommitted } from "@kmind/app";
import { openKmindZenObsidianThemeDesignerModal } from "./ui/obsidian-theme-designer-modal";
import { registerObsidianVaultLinkDrag } from "./ui/obsidian-vault-link-drop";
import {
  destroyKmindZenObsidianUpdateDialog,
  markKmindZenObsidianUpdateDialogCurrentVersionRead,
  maybeAutoOpenKmindZenObsidianUpdateDialog,
  openKmindZenObsidianUpdateDialog,
} from "./ui/obsidian-update-dialog-host";

const ONBOARDING_SEEN_VERSION = 1;

const ONBOARDING_MEDIA: GuideMediaByLocale = {
  "zh-CN": {
    create: onboardingCreateZh,
    linkNote: onboardingLinkNoteZh,
    embedMap: onboardingEmbedMapZh,
    viewModes: onboardingViewModesZh,
    whiteboard: onboardingWhiteboardZh,
    zen: onboardingZenZh,
  },
  "en-US": {
    create: onboardingCreateEn,
    linkNote: onboardingLinkNoteEn,
    embedMap: onboardingEmbedMapEn,
    viewModes: onboardingViewModesEn,
    whiteboard: onboardingWhiteboardEn,
    zen: onboardingZenEn,
  },
};

function resolveOnboardingMediaLocale(locale: string): GuideMediaLocale {
  if (locale === "zh-CN" || locale === "en-US") return locale;
  throw new Error(`No onboarding media for locale ${locale}`);
}

type KmindZenPluginData = {
  onboarding?: {
    obsidianGuideSeenVersion?: number | undefined;
  } | undefined;
};

class KmindZenSettingsTab extends PluginSettingTab {
  constructor(
    app: PluginSettingTab["app"],
    plugin: PluginSettingTab["plugin"],
    private readonly i18n: ReturnType<typeof createObsidianUiI18n>,
    private readonly t: (key: string, params?: Record<string, unknown> | undefined) => string,
    private readonly openGuide: () => void,
    private readonly openUpdates: () => void,
    private readonly openThemeDesigner: () => void,
  ) {
    super(app, plugin);
  }

  private unmountShortcutSettings: (() => void) | null = null;

  override display(): void {
    const t = this.t;
    const { containerEl } = this;
    this.unmountShortcutSettings?.();
    this.unmountShortcutSettings = null;
    containerEl.empty();
    containerEl.createEl("h2", { text: t("obsidian.settings.title") });

    const state = kmindZenViewModesDefaultsStore.getState();
    // The mouse's and the keyboard's settings (the drag mode, the wheel, the whiteboard's modifier, the node's entry buttons, the key
    // table) have no touch counterpart: a touch phone's page has none of them. Their stored values are not touched, and the double click on
    // the blank canvas, which a finger has, stays.
    const touchPhone = resolveWorkspacePresentationSnapshot().touchPhone;

    // The quick start teaches the mouse and the keyboard: a touch phone has no entry to it (the updates' button stays).
    if (!touchPhone) {
      containerEl.createEl("h3", { text: t("obsidian.settings.section.guide") });
      new Setting(containerEl)
        .setName(t("obsidian.settings.section.guide"))
        .setDesc(t("obsidian.settings.guide.desc"))
        .addButton((btn) => {
          btn.setButtonText(t("obsidian.settings.guide.button.open"));
          btn.setCta();
          btn.onClick(() => {
            this.openGuide();
          });
        });
    }

    new Setting(containerEl)
      .setName(t("obsidian.settings.updates.label"))
      .setDesc(t("obsidian.settings.updates.desc"))
      .addButton((btn) => {
        btn.setButtonText(t("obsidian.settings.updates.button.open"));
        btn.onClick(() => {
          this.openUpdates();
        });
      });

    containerEl.createEl("h3", { text: t("obsidian.settings.section.themeDesigner") });
    new Setting(containerEl)
      .setName(t("obsidian.settings.themeDesigner.label"))
      .setDesc(t("obsidian.settings.themeDesigner.desc"))
      .addButton((btn) => {
        btn.setButtonText(t("obsidian.settings.themeDesigner.button.open"));
        btn.onClick(() => {
          this.openThemeDesigner();
        });
      });

    new Setting(containerEl)
      .setName(t("obsidian.settings.viewModes.zen.label"))
      .setDesc(t("obsidian.settings.viewModes.zen.desc"))
      .addToggle((toggle) => {
        toggle.setValue(state.zenMode);
        toggle.onChange((value) => {
          void kmindZenViewModesDefaultsStore.set(this.app, { zenMode: value });
        });
      });

    new Setting(containerEl)
      .setName(t("obsidian.settings.viewModes.readOnly.label"))
      .setDesc(t("obsidian.settings.viewModes.readOnly.desc"))
      .addToggle((toggle) => {
        toggle.setValue(state.readOnly);
        toggle.onChange((value) => {
          void kmindZenViewModesDefaultsStore.set(this.app, { readOnly: value });
        });
      });

    containerEl.createEl("h3", { text: t("obsidian.settings.section.canvasInteraction") });

    if (!touchPhone) {
      const canvasDragModeSetting = new Setting(containerEl)
        .setName(t("obsidian.settings.canvasInteraction.dragMode.label"))
        .setDesc(t("obsidian.settings.canvasInteraction.dragMode.desc"))
        .addDropdown((dropdown) => {
          dropdown.addOption("pan-first", t("obsidian.settings.canvasInteraction.dragMode.panFirst"));
          dropdown.addOption("select-first", t("obsidian.settings.canvasInteraction.dragMode.selectFirst"));
          dropdown.setValue(state.canvasDragMode);
          dropdown.onChange((value) => {
            void kmindZenViewModesDefaultsStore.set(this.app, { canvasDragMode: value === "select-first" ? "select-first" : "pan-first" });
          });
        });
      const canvasDragModeHelp = canvasDragModeSetting.descEl.createDiv({ cls: "kmind-zen-settings-option-help" });
      for (const item of [
        {
          label: t("obsidian.settings.canvasInteraction.dragMode.panFirst"),
          desc: t("obsidian.settings.canvasInteraction.dragMode.panFirstDesc"),
        },
        {
          label: t("obsidian.settings.canvasInteraction.dragMode.selectFirst"),
          desc: t("obsidian.settings.canvasInteraction.dragMode.selectFirstDesc"),
        },
      ]) {
        const row = canvasDragModeHelp.createDiv({ cls: "kmind-zen-settings-option-help__item" });
        row.createSpan({ cls: "kmind-zen-settings-option-help__label", text: item.label });
        row.appendText(`: ${item.desc}`);
      }

      const wheelBehaviorSetting = new Setting(containerEl)
        .setName(t("obsidian.settings.canvasInteraction.wheelBehavior.label"))
        .setDesc(t("obsidian.settings.canvasInteraction.wheelBehavior.desc"))
        .addDropdown((dropdown) => {
          dropdown.addOption("auto", t("obsidian.settings.canvasInteraction.wheelBehavior.auto"));
          dropdown.addOption("zoom", t("obsidian.settings.canvasInteraction.wheelBehavior.zoom"));
          dropdown.addOption("pan-with-modifier-zoom", t("obsidian.settings.canvasInteraction.wheelBehavior.panWithModifierZoom"));
          dropdown.addOption("disabled", t("obsidian.settings.canvasInteraction.wheelBehavior.disabled"));
          dropdown.setValue(state.wheelBehavior);
          dropdown.onChange((value) => {
            void kmindZenViewModesDefaultsStore.set(this.app, {
              wheelBehavior: normalizeCanvasWheelBehavior(value),
              swipeTipShown: true,
            });
          });
        });
      const wheelBehaviorHelp = wheelBehaviorSetting.descEl.createDiv({ cls: "kmind-zen-settings-option-help" });
      for (const item of [
        {
          label: t("obsidian.settings.canvasInteraction.wheelBehavior.auto"),
          desc: t("obsidian.settings.canvasInteraction.wheelBehavior.autoDesc"),
        },
        {
          label: t("obsidian.settings.canvasInteraction.wheelBehavior.zoom"),
          desc: t("obsidian.settings.canvasInteraction.wheelBehavior.zoomDesc"),
        },
        {
          label: t("obsidian.settings.canvasInteraction.wheelBehavior.panWithModifierZoom"),
          desc: t("obsidian.settings.canvasInteraction.wheelBehavior.panWithModifierZoomDesc"),
        },
        {
          label: t("obsidian.settings.canvasInteraction.wheelBehavior.disabled"),
          desc: t("obsidian.settings.canvasInteraction.wheelBehavior.disabledDesc"),
        },
      ]) {
        const row = wheelBehaviorHelp.createDiv({ cls: "kmind-zen-settings-option-help__item" });
        row.createSpan({ cls: "kmind-zen-settings-option-help__label", text: item.label });
        row.appendText(`: ${item.desc}`);
      }
    }

    new Setting(containerEl)
      .setName(t("editor.canvasSettings.blankDoubleClick.label"))
      .setDesc(t("editor.canvasSettings.blankDoubleClick.desc"))
      .addDropdown((dropdown) => {
        dropdown.addOption("default", t("editor.canvasSettings.blankDoubleClick.default"));
        dropdown.addOption("add-root", t("editor.canvasSettings.blankDoubleClick.addRoot"));
        dropdown.addOption("fit", t("editor.canvasSettings.blankDoubleClick.fit"));
        dropdown.addOption("none", t("editor.canvasSettings.blankDoubleClick.none"));
        dropdown.setValue(state.blankDoubleClickAction ?? "default");
        dropdown.onChange((value) => {
          void kmindZenViewModesDefaultsStore.set(this.app, { blankDoubleClickAction: normalizeBlankDoubleClickAction(value) });
        });
      });

    if (!touchPhone) {
      // The whiteboard's canvas settings (phase-34.54 model, phase-34.55 entry).
      containerEl.createEl("h4", { text: t("obsidian.settings.canvasInteraction.whiteboard.title") });
      const modifierPlatform = resolveWhiteboardShortcutPlatform(typeof window === "undefined" ? null : window);
      new Setting(containerEl)
        .setName(t("obsidian.settings.canvasInteraction.whiteboardModifier.label"))
        .setDesc(t("obsidian.settings.canvasInteraction.whiteboardModifier.desc"))
        .addDropdown((dropdown) => {
          dropdown.addOption("alt", formatWhiteboardModifier("alt", modifierPlatform));
          dropdown.addOption("alt-shift", formatWhiteboardModifier("alt-shift", modifierPlatform));
          dropdown.setValue(state.whiteboardModifier);
          dropdown.onChange((value) => {
            const whiteboardModifier = normalizeWhiteboardBlankModifier(value);
            if (whiteboardModifier) void kmindZenViewModesDefaultsStore.set(this.app, { whiteboardModifier });
          });
        });
      new Setting(containerEl)
        .setName(t("obsidian.settings.canvasInteraction.blankDragSelectsWhiteboard.label"))
        .setDesc(t("obsidian.settings.canvasInteraction.blankDragSelectsWhiteboard.desc"))
        .addToggle((toggle) => {
          toggle.setValue(state.blankDragSelectsWhiteboard);
          toggle.onChange((value) => {
            void kmindZenViewModesDefaultsStore.set(this.app, { blankDragSelectsWhiteboard: value });
          });
        });
      new Setting(containerEl)
        .setName(t("obsidian.settings.canvasInteraction.unselectedImageTarget.label"))
        .setDesc(t("obsidian.settings.canvasInteraction.unselectedImageTarget.desc"))
        .addDropdown((dropdown) => {
          dropdown.addOption("follow-whiteboard-toolbar", t("obsidian.settings.canvasInteraction.unselectedImageTarget.follow"));
          dropdown.addOption("mindmap", t("obsidian.settings.canvasInteraction.unselectedImageTarget.mindmap"));
          dropdown.addOption("whiteboard", t("obsidian.settings.canvasInteraction.unselectedImageTarget.whiteboard"));
          dropdown.setValue(state.unselectedImageTarget);
          dropdown.onChange((value) => {
            const unselectedImageTarget = normalizeWhiteboardUnselectedImageTarget(value);
            if (unselectedImageTarget) void kmindZenViewModesDefaultsStore.set(this.app, { unselectedImageTarget });
          });
        });
      new Setting(containerEl)
        .setName(t("obsidian.settings.canvasInteraction.whiteboardToolbarWheel.label"))
        .setDesc(t("obsidian.settings.canvasInteraction.whiteboardToolbarWheel.desc"))
        .addDropdown((dropdown) => {
          dropdown.addOption("pan", t("obsidian.settings.canvasInteraction.whiteboardToolbarWheel.pan"));
          dropdown.addOption("follow-mindmap", t("obsidian.settings.canvasInteraction.whiteboardToolbarWheel.follow"));
          dropdown.setValue(state.whiteboardToolbarWheel);
          dropdown.onChange((value) => {
            const whiteboardToolbarWheel = normalizeWhiteboardToolbarWheel(value);
            if (whiteboardToolbarWheel) void kmindZenViewModesDefaultsStore.set(this.app, { whiteboardToolbarWheel });
          });
        });
    }

    // The node's "+" and menu buttons are not drawn on a touch phone (the host passes `nodeEntryControls="hidden"`).
    if (!touchPhone) {
      containerEl.createEl("h3", { text: t("obsidian.settings.section.nodeEntryControls") });

      new Setting(containerEl)
        .setName(t("obsidian.settings.nodeEntryControls.addChild.label"))
        .setDesc(t("obsidian.settings.nodeEntryControls.addChild.desc"))
        .addToggle((toggle) => {
          toggle.setValue(state.showAddChildButton);
          toggle.onChange((value) => {
            void kmindZenViewModesDefaultsStore.set(this.app, { showAddChildButton: value });
          });
        });

      new Setting(containerEl)
        .setName(t("obsidian.settings.nodeEntryControls.nodeMenu.label"))
        .setDesc(t("obsidian.settings.nodeEntryControls.nodeMenu.desc"))
        .addToggle((toggle) => {
          toggle.setValue(state.showNodeMenuTrigger);
          toggle.onChange((value) => {
            void kmindZenViewModesDefaultsStore.set(this.app, { showNodeMenuTrigger: value });
          });
        });
    }

    containerEl.createEl("h3", { text: t("obsidian.settings.section.imageCompression") });

    new Setting(containerEl)
      .setName(t("obsidian.settings.imageCompression.enabled.label"))
      .setDesc(t("obsidian.settings.imageCompression.enabled.desc"))
      .addToggle((toggle) => {
        toggle.setValue(state.imageCompressionEnabled);
        toggle.onChange((value) => {
          void kmindZenViewModesDefaultsStore.set(this.app, { imageCompressionEnabled: value });
        });
      });

    if (touchPhone) {
      // The key table is for a keyboard, a touch phone has none of it. The WebView compatibility rendering, a switch that sat in it, is a
      // row of its own here (the phone's view menu of Obsidian has none), with the setting and the storage it has everywhere.
      const webView = readWebViewRenderPreference("obsidian");
      const webViewSetting = new Setting(containerEl)
        .setName(t("editor.webviewRendering.label"))
        .setDesc(t("editor.webviewRendering.description"))
        .addToggle((toggle) => {
          toggle.setValue(webView === "on");
          toggle.setDisabled(webView === "unavailable");
          toggle.onChange((value) => {
            try {
              writeWebViewRenderPreference("obsidian", value);
            } catch {
              toggle.setValue(!value);
              new Notice(t("editor.webviewRendering.storageError"));
            }
          });
        });
      if (webView === "unavailable") webViewSetting.descEl.createDiv({ cls: "mod-warning", text: t("editor.webviewRendering.storageError") });
    } else {
      containerEl.createEl("h3", { text: t("obsidian.settings.section.shortcuts") });
      const shortcutEditor = containerEl.createDiv({ cls: "kmind-zen-obsidian-shortcut-settings" });
      shortcutEditor.style.maxHeight = "520px";
      shortcutEditor.style.overflow = "auto";
      shortcutEditor.style.border = "1px solid var(--background-modifier-border)";
      shortcutEditor.style.borderRadius = "8px";
      shortcutEditor.style.marginBottom = "12px";
      this.unmountShortcutSettings = mountObsidianShortcutSettingsSection({ container: shortcutEditor, app: this.app, i18n: this.i18n });
      new Setting(containerEl)
        .setName(t("obsidian.settings.shortcuts.global.label"))
        .setDesc(t("obsidian.settings.shortcuts.global.desc"))
        .addButton((btn) => {
          btn.setButtonText(t("obsidian.settings.shortcuts.reset"));
          btn.onClick(() => {
            void kmindZenObsidianKeymapOverridesStore.reset(this.app).finally(() => this.display());
          });
        });
    }

    containerEl.createEl("h3", { text: t("obsidian.settings.section.license") });

    const licenseSnapshot = kmindZenObsidianLicenseStore.getSnapshot();
    const plan = formatKmindZenLicensePlanLabel(licenseSnapshot.payload, t("kmind.common.emptyDash"));
    const expiresAtText = (() => {
      if (!licenseSnapshot.payload) return t("kmind.common.emptyDash");
      if (licenseSnapshot.payload.plan === "perpetual") return t("obsidian.settings.license.expires.never");
      if (!licenseSnapshot.payload.expiresAtMs) return t("kmind.common.emptyDash");
      try {
        return new Date(licenseSnapshot.payload.expiresAtMs).toLocaleString();
      } catch {
        return String(licenseSnapshot.payload.expiresAtMs);
      }
    })();
    const statusLabel =
      licenseSnapshot.status === "active"
        ? t("obsidian.license.status.active")
        : licenseSnapshot.status === "expired"
          ? t("obsidian.license.status.expired")
          : licenseSnapshot.status === "invalid"
            ? t("obsidian.license.status.invalid")
            : licenseSnapshot.status === "none"
              ? t("obsidian.license.status.none")
              : licenseSnapshot.status;
    const statusLine = t("obsidian.settings.license.statusLine", { status: statusLabel, plan, expires: expiresAtText });

    new Setting(containerEl)
      .setName(t("obsidian.settings.license.status.label"))
      .setDesc(statusLine)
      .addButton((btn) => {
        btn.setButtonText(t("obsidian.settings.license.action.refresh"));
        btn.onClick(() => {
          void bootstrapKmindZenObsidianLicense().finally(() => this.display());
        });
      });

    const dialog = createObsidianDialogPort(this.app);
    const normalizeEmail = (value: string) => String(value ?? "").trim().replaceAll(/\s+/g, "").toLowerCase();
    const isValidEmail = (email: string) => email.length > 0 && email.length <= 254 && email.includes("@");
    const normalizeKey = (value: string) => String(value ?? "").trim().replaceAll(/\s+/g, "").toUpperCase();

    let busy = false;
    const run = (fn: () => Promise<void>) => {
      if (busy) return;
      busy = true;
      void fn()
        .catch((error) => {
          const message = error instanceof Error ? error.message : String(error);
          new Notice(`KMind Zen: ${message || t("obsidian.error.operationFailed")}`);
        })
        .finally(() => {
          busy = false;
          this.display();
        });
    };

    new Setting(containerEl)
      .setName(t("obsidian.settings.section.actions"))
      .setDesc(t("obsidian.settings.actions.desc"))
      .addButton((btn) => {
        btn.setButtonText(t("obsidian.settings.actions.button.startTrial"));
        btn.setCta();
        btn.onClick(() => {
          run(async () => {
            const rawEmail = await dialog.prompt({ title: t("obsidian.settings.title"), message: t("obsidian.settings.prompt.emailForTrial") });
            if (rawEmail === null) return;
            const email = normalizeEmail(rawEmail);
            if (!isValidEmail(email)) throw new Error(t("obsidian.error.invalidEmail"));
            await kmindZenObsidianLicenseStore.ensureLoaded();
            const devicePubKeyB64 = kmindZenObsidianLicenseStore.getDevicePubKeyB64();
            if (!devicePubKeyB64) throw new Error(t("obsidian.error.deviceKeyMissing"));
            const res = await apiClaimTrial({ email, devicePubKeyB64 });
            if (!res.ok) throw new Error(`${res.error.code}: ${res.error.message}`);
            await kmindZenObsidianLicenseStore.setSession(res.result);
            new Notice(t("obsidian.notice.trialActivated"));
          });
        });
      })
      .addButton((btn) => {
        btn.setButtonText(t("obsidian.settings.actions.button.activate"));
        btn.setCta();
        btn.onClick(() => {
          run(async () => {
            const rawEmail = await dialog.prompt({ title: t("obsidian.settings.title"), message: t("obsidian.settings.prompt.emailForBind") });
            if (rawEmail === null) return;
            const email = normalizeEmail(rawEmail);
            if (!isValidEmail(email)) throw new Error(t("obsidian.error.invalidEmail"));

            const rawKey = await dialog.prompt({ title: t("obsidian.settings.title"), message: t("obsidian.settings.prompt.activationKey") });
            if (rawKey === null) return;
            const licenseKey = normalizeKey(rawKey);
            if (!licenseKey) throw new Error(t("obsidian.error.missingActivationKey"));

            await kmindZenObsidianLicenseStore.ensureLoaded();
            const devicePubKeyB64 = kmindZenObsidianLicenseStore.getDevicePubKeyB64();
            if (!devicePubKeyB64) throw new Error(t("obsidian.error.deviceKeyMissing"));

            const res = await apiActivateLicense({ licenseKey, email, devicePubKeyB64 });
            if (!res.ok) throw new Error(`${res.error.code}: ${res.error.message}`);
            await kmindZenObsidianLicenseStore.setSession(res.result);
            new Notice(t("obsidian.notice.activated"));
          });
        });
      })
      .addButton((btn) => {
        btn.setButtonText(t("obsidian.settings.actions.button.clearLocal"));
        btn.onClick(() => {
          run(async () => {
            const ok = await dialog.confirm(t("obsidian.settings.confirm.clearLocal"));
            if (!ok) return;
            await kmindZenObsidianLicenseStore.clearSession();
            new Notice(t("obsidian.notice.localCleared"));
          });
        });
      })
      .addButton((btn) => {
        btn.setButtonText(t("obsidian.settings.actions.button.buy"));
        btn.onClick(() => {
          openObsidianLicensePaywallModal(this.app, { initialPurchaseOpen: true });
        });
      });
  }

  override hide(): void {
    this.unmountShortcutSettings?.();
    this.unmountShortcutSettings = null;
    super.hide();
  }
}

function normalizeVaultPath(path: string): string {
  return String(path ?? "").replace(/\\/g, "/").replace(/^\/+/, "");
}

function sanitizeFileName(name: string): string {
  const trimmed = String(name ?? "").trim() || "Untitled";
  return trimmed.replace(/[\\/]+/g, "_");
}

async function ensureFolder(plugin: Plugin, dir: string): Promise<void> {
  const { vault } = plugin.app;
  const normalized = normalizeVaultPath(dir).replace(/\/+$/g, "");
  if (!normalized) return;
  const existing = vault.getAbstractFileByPath(normalized);
  if (existing instanceof TFile) throw new Error(`Cannot create folder "${normalized}": a file exists at that path.`);
  if (existing) return;
  await vault.createFolder(normalized);
}

async function createUniqueFile(plugin: Plugin, dir: string, baseName: string, ext: string): Promise<string> {
  const { vault } = plugin.app;
  const normalizedDir = normalizeVaultPath(dir).replace(/\/+$/g, "");
  const safeBase = sanitizeFileName(baseName);
  const join = (name: string) => (normalizedDir ? `${normalizedDir}/${name}` : name);
  const withExt = (name: string) => join(`${name}.${ext}`);

  if (!vault.getAbstractFileByPath(withExt(safeBase))) return withExt(safeBase);
  for (let i = 2; i < 1000; i += 1) {
    const candidate = `${safeBase} (${i})`;
    if (!vault.getAbstractFileByPath(withExt(candidate))) return withExt(candidate);
  }
  return withExt(`${safeBase}-${Date.now()}`);
}

export default class KmindZenObsidianPlugin extends Plugin {
  private devHotReload: { dispose: () => void } | null = null;
  private unregisterMapEmbeds: (() => void) | null = null;
  private uiI18n: ReturnType<typeof createObsidianUiI18n> | null = null;
  private pluginData: KmindZenPluginData = {};
  private onboardingModal: { close: () => void } | null = null;

  private async createNewMapAt(args: { dir: string; title?: string | undefined }): Promise<TFile> {
    await ensureFolder(this, args.dir);
    const fallbackTitle = this.uiI18n?.t("obsidian.map.untitled") ?? "Untitled";
    const title = String(args.title ?? "").trim() || fallbackTitle;
    const path = await createUniqueFile(this, args.dir, title, "kmindz");
    const text = await createEmptyKmindzText({ title });
    return this.app.vault.create(path, text);
  }

  private getT(): ((key: string, params?: Record<string, unknown> | undefined) => string) | null {
    if (!this.uiI18n) return null;
    return (key, params) => this.uiI18n!.t(key, params);
  }

  private isOnboardingSeen(): boolean {
    return (this.pluginData.onboarding?.obsidianGuideSeenVersion ?? 0) >= ONBOARDING_SEEN_VERSION;
  }

  private async markOnboardingSeen(): Promise<void> {
    if (this.isOnboardingSeen()) return;
    this.pluginData = {
      ...this.pluginData,
      onboarding: {
        ...(this.pluginData.onboarding ?? {}),
        obsidianGuideSeenVersion: ONBOARDING_SEEN_VERSION,
      },
    };
    await this.saveData(this.pluginData);
  }

  private openOnboardingGuide(): void {
    const t = this.getT();
    if (!t || !this.uiI18n) return;
    this.onboardingModal?.close();
    this.onboardingModal = openKmindZenObsidianOnboardingModal({
      app: this.app,
      t,
      iconSvg: rawIconSvg,
      media: ONBOARDING_MEDIA[resolveOnboardingMediaLocale(this.uiI18n.getLocale())],
      onClose: () => {
        this.onboardingModal = null;
      },
    });
  }

  private openThemeDesigner(): void {
    if (!this.uiI18n) return;
    openKmindZenObsidianThemeDesignerModal(this.app, this.uiI18n, rawIconSvg);
  }

  private async maybeAutoOpenOnboardingGuide(): Promise<boolean> {
    if (resolveWorkspacePresentationSnapshot().touchPhone) return false;
    if (this.isOnboardingSeen()) return false;
    await this.markOnboardingSeen();
    this.openOnboardingGuide();
    return true;
  }

  override async onload(): Promise<void> {
    addIcon(KMIND_FILE_VIEW_ICON, KMIND_FILE_VIEW_ICON_SVG);
    if (__KMIND_ZEN_DEV_BUILD_ID__) console.info("%c[kmind-obsidian] build id: " + __KMIND_ZEN_DEV_BUILD_ID__, "color: #16a34a; font-weight: bold");
    this.pluginData = ((await this.loadData()) as KmindZenPluginData | null) ?? {};
    const uiI18n = createObsidianUiI18n();
    this.uiI18n = uiI18n;
    const t = (key: string, params?: Record<string, unknown> | undefined) => uiI18n.t(key, params);
    const convertNoteToMap = async (note: TFile) => {
      try {
        const markdown = await this.app.vault.read(note);
        const title = note.basename;
        const dir = note.parent?.path ?? "";
        const doc = createDocumentFromObsidianNote({
          markdown,
          sourceFile: note,
          getFirstLinkpathDest: (target, sourcePath) => this.app.metadataCache.getFirstLinkpathDest(target, sourcePath),
        });
        const text = await createKmindzTextFromDocument({ title, doc });
        const path = await createUniqueFile(this, dir, title, "kmindz");
        const file = await this.app.vault.create(path, text);
        await openObsidianFileFrom(this.app.workspace.getLeaf(true), file, "note-to-map");
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        new Notice(t("obsidian.error.noteToMapFailed", { path: note.path, message }));
      }
    };

    await ensureKmindZenViewModesDefaultsLoaded(this.app);
    if (kmindZenViewModesDefaultsStore.shouldShowCanvasInteractionTip()) {
      new Notice(t("obsidian.notice.canvasInteractionTip"), 5000);
      void kmindZenViewModesDefaultsStore.markCanvasInteractionTipShown(this.app);
    }
    await ensureKmindZenObsidianKeymapOverridesLoaded(this.app);

    void kmindZenObsidianLicenseStore.ensureLoaded().catch((error) => {
      console.warn("[kmind-zen] license ensureLoaded failed:", error);
    });
    void bootstrapKmindZenObsidianLicense();

    this.registerHoverLinkSource(OBSIDIAN_VAULT_LINK_HOVER_SOURCE, { display: this.manifest.name, defaultMod: false });
    const getDragUriList = registerObsidianVaultLinkDrag(this);
    this.registerView(VIEW_TYPE_KMIND, (leaf) => new KmindFileView(leaf, getDragUriList, (menu, view) => {
      const kmindApp = view.runtime?.app;
      if (!kmindApp?.isCommandEnabled(OBSIDIAN_COPY_MAP_EMBED_COMMAND_ID)) return;
      menu.addItem((item) => {
        item.setTitle(t("obsidian.nodeLinks.copyMapEmbed"));
        item.onClick(() => { void kmindApp.dispatch(OBSIDIAN_COPY_MAP_EMBED_COMMAND_ID).catch(rethrowUnlessWhiteboardEditorUncommitted); });
      });
    }));
    this.registerExtensions(["kmindz"], VIEW_TYPE_KMIND);
    const liveEmbeds = new Set<KmindObsidianEmbed>();
    const embedRegistry = (this.app as typeof this.app & { embedRegistry?: unknown }).embedRegistry;
    const embedRegistration = registerObsidianMapEmbeds(embedRegistry, (context, file, subpath) => {
      const embed = new KmindObsidianEmbed(context, file, subpath);
      liveEmbeds.add(embed);
      embed.register(() => { liveEmbeds.delete(embed); });
      return embed;
    });
    if (embedRegistration.ok) {
      this.unregisterMapEmbeds = () => {
        try {
          embedRegistration.unregister();
        } finally {
          for (const embed of liveEmbeds) embed.unload();
          liveEmbeds.clear();
        }
      };
    } else {
      const reason = embedRegistration.reason === "error"
        ? t("obsidian.embed.registrationError", { message: embedRegistration.message })
        : t(embedRegistration.reason === "occupied" ? "obsidian.embed.occupied" : "obsidian.embed.missingInterface");
      const message = t("obsidian.embed.unavailable", { reason });
      console.error("[kmind-zen]", message);
      new Notice(message);
    }
    this.registerObsidianProtocolHandler(OBSIDIAN_MAP_PROTOCOL_ACTION, async ({ action: _action, ...parameters }) => {
      const target = parseObsidianMapAddressParameters(parameters);
      if (!target) {
        new Notice(t("obsidian.mapAddress.invalid"));
        return;
      }

      const file = this.app.vault.getFileByPath(target.file);
      if (!file) {
        new Notice(t("obsidian.mapAddress.fileNotFound", { path: target.file }));
        return;
      }
      if (file.extension !== "kmindz") {
        new Notice(t("obsidian.mapAddress.wrongFileType", { path: target.file }));
        return;
      }

      try {
        await openObsidianMap({
          workspace: this.app.workspace,
          file,
          target,
          viewUnavailableMessage: t("obsidian.mapAddress.viewUnavailable"),
        });
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        new Notice(t("obsidian.mapAddress.openFailed", { path: target.file, message }));
      }
    });

    this.addSettingTab(new KmindZenSettingsTab(
      this.app,
      this,
      uiI18n,
      t,
      () => this.openOnboardingGuide(),
      () => openKmindZenObsidianUpdateDialog(this.app),
      () => this.openThemeDesigner(),
    ));

    const newMap = async () => {
      try {
        const title = t("obsidian.map.untitled");
        const sourcePath = this.app.workspace.getActiveFile()?.path ?? "";
        // No file name: Obsidian only knows a new-file location for notes and logs an error for other extensions.
        const folder = this.app.fileManager.getNewFileParent(sourcePath);
        const file = await this.createNewMapAt({ dir: folder.path, title });
        await openObsidianFileFrom(this.app.workspace.getLeaf(true), file, "new-map");
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        new Notice(t("obsidian.error.createMapFailed", { message }));
      }
    };
    const newMapTitle = t("obsidian.command.newMap");
    this.addCommand({ id: "kmind-new-map", name: newMapTitle, callback: newMap });
    this.addRibbonIcon(KMIND_FILE_VIEW_ICON, newMapTitle, newMap);

    this.addCommand({
      id: "kmind-note-to-map",
      name: t("obsidian.command.noteToMap"),
      checkCallback: (checking) => {
        const file = this.app.workspace.getActiveFile();
        if (!file || file.extension !== "md") return false;
        if (!checking) void convertNoteToMap(file);
        return true;
      },
    });

    this.addCommand({
      id: "kmind-copy-map-embed",
      name: t("obsidian.command.copyMapEmbed"),
      checkCallback: (checking) => {
        const kmindApp = this.app.workspace.getActiveViewOfType(KmindFileView)?.runtime?.app;
        if (!kmindApp?.isCommandEnabled(OBSIDIAN_COPY_MAP_EMBED_COMMAND_ID)) return false;
        if (!checking) void kmindApp.dispatch(OBSIDIAN_COPY_MAP_EMBED_COMMAND_ID).catch(rethrowUnlessWhiteboardEditorUncommitted);
        return true;
      },
    });

    this.addCommand({
      id: "kmind-reopen-active-file",
      name: t("obsidian.command.openActiveFile"),
      checkCallback: (checking) => {
        const file = this.app.workspace.getActiveFile();
        if (!file) return false;
        if (file.extension !== "kmindz") return false;
        if (checking) return true;
        void openObsidianFileFrom(this.app.workspace.getLeaf(true), file, "open-file-command");
        return true;
      },
    });

    this.addCommand({
      id: "kmind-quick-start-guide",
      name: t("obsidian.command.quickStart"),
      // Not offered on a touch phone: the guide teaches the mouse and the keyboard.
      checkCallback: (checking) => {
        if (resolveWorkspacePresentationSnapshot().touchPhone) return false;
        if (!checking) this.openOnboardingGuide();
        return true;
      },
    });

    this.addCommand({
      id: "kmind-open-theme-designer",
      name: t("obsidian.command.themeDesigner"),
      callback: () => {
        this.openThemeDesigner();
      },
    });

    const renameLinks = createObsidianLinkRenameHandler({
      vault: this.app.vault,
      alwaysUpdateLinks: () => readObsidianAlwaysUpdateLinks(this.app.vault),
      getEditingProject: (file) => {
        for (const { view } of this.app.workspace.getLeavesOfType(VIEW_TYPE_KMIND)) {
          if (!(view instanceof KmindFileView) || view.file !== file) continue;
          const runtime = view.runtime;
          if (runtime?.app.host.ports.projectEditLease?.getState().editable) return runtime;
        }
        return null;
      },
      createDiskStore: (file, openingText, isEditable) => createObsidianProjectLinkStore({ app: this.app, file, openingText, isEditable }),
      confirm: ({ maps, links }) => createObsidianDialogPort(this.app).confirm(t("obsidian.vaultLinks.renameConfirm", { maps, links })),
      checkpointName: t("obsidian.vaultLinks.renameCheckpoint"),
      report: (issues) => {
        const lines = issues.map(({ path, mapTitle, reason, error }) => {
          const location = mapTitle ? `${path} · ${mapTitle}` : path;
          const detail = error instanceof Error ? error.message : error === undefined ? "" : String(error);
          const message = t(`obsidian.vaultLinks.renameIssue.${reason}`);
          return `${location} — ${message}${detail ? ` (${detail})` : ""}`;
        });
        new Notice([t("obsidian.vaultLinks.renameUnfinished"), ...lines].join("\n"), 12000);
      },
    });
    this.register(() => renameLinks.dispose());
    const collectRenamedFiles = createObsidianFileMoveCollector();
    this.registerEvent(this.app.vault.on("rename", (file, oldPath) => {
      const moves = collectRenamedFiles(file, oldPath);
      if (moves.length === 0) return;
      for (const { from, to } of moves) {
        if (!isObsidianMapPath(to)) continue;
        void recordObsidianSafetyRename(this.app, from, to).catch(error => {
          new Notice(`KMind: ${error instanceof Error ? error.message : String(error)}`);
        });
      }
      void renameLinks.rename(moves).catch(error => {
        new Notice(t("obsidian.vaultLinks.renameFailed", { message: error instanceof Error ? error.message : String(error) }));
      });
    }));
    this.registerEvent(
      this.app.workspace.on("file-menu", (menu: Menu, file: TAbstractFile) => {
        menu.addItem((item) => {
          item.setTitle(t("obsidian.menu.newMap"));
          item.onClick(() => {
            const dir = file instanceof TFolder ? file.path : file.parent?.path ?? "";
            void this.createNewMapAt({ dir, title: t("obsidian.map.untitled") })
              .then((created) => openObsidianFileFrom(this.app.workspace.getLeaf(true), created, "new-map"))
              .catch((error) => {
                const message = error instanceof Error ? error.message : String(error);
                new Notice(t("obsidian.error.createMapFailed", { message }));
              });
          });
        });
        if (file instanceof TFile && file.extension === "md") {
          menu.addItem((item) => {
            item.setTitle(t("obsidian.command.noteToMap"));
            item.onClick(() => { void convertNoteToMap(file); });
          });
        }
        if (file instanceof TFile && file.extension === "kmindz") {
          menu.addItem((item) => {
            item.setTitle(t("obsidian.nodeLinks.copyEmbed"));
            item.onClick(() => {
              navigator.clipboard.writeText(buildObsidianMapEmbedText(this.app.fileManager, file, {})).then(
                () => new Notice(t("obsidian.nodeLinks.embedCopied")),
                (error) => new Notice(t("obsidian.nodeLinks.copyFailed", { message: error instanceof Error ? error.message : String(error) })),
              );
            });
          });
        }
      }),
    );

    this.addCommand({
      id: "kmind-dev-reload-plugin",
      name: "KMind Dev: Reload plugin",
      callback: () => {
        void devReloadPluginNow(this);
      },
    });

    this.devHotReload = setupDevAutoReload(this);
    await maybeReopenAfterDevReload(this);
    this.app.workspace.onLayoutReady(() => {
      void this.maybeAutoOpenOnboardingGuide()
        .then((openedOnboarding) => {
          if (openedOnboarding) {
            markKmindZenObsidianUpdateDialogCurrentVersionRead(this.app);
            return;
          }
          maybeAutoOpenKmindZenObsidianUpdateDialog(this.app);
        })
        .catch((error) => {
          console.error("[kmind-zen] open onboarding guide failed:", error);
          maybeAutoOpenKmindZenObsidianUpdateDialog(this.app);
        });
    });
  }

  override onunload(): void {
    this.onboardingModal?.close();
    this.onboardingModal = null;
    destroyKmindZenObsidianUpdateDialog();
    this.devHotReload?.dispose();
    this.devHotReload = null;
    this.app.workspace.detachLeavesOfType(VIEW_TYPE_KMIND);
    this.unregisterMapEmbeds?.();
    this.unregisterMapEmbeds = null;
  }
}
