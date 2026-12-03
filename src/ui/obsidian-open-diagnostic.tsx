import { useMemo } from "react";
import { apiVersion, Platform, type App, type TFile } from "obsidian";
import { collectOpenDiagnostic, diagnosticCertificate, diagnosticEnvironment, type DiagnosticContactPort } from "@kmind/app";
import { OpenDiagnosticPanel } from "@kmind/app-react";
import { resolveObsidianLocale } from "../i18n/ui-i18n";
import { createObsidianDiagnosticSource } from "../host/obsidian/obsidian-diagnostic-source";
import { createObsidianDiagnosticExporter } from "../host/obsidian/obsidian-diagnostic-export";
import { createObsidianFilesPort } from "../host/obsidian/obsidian-files";
import type { ObsidianOpenAttempt } from "../host/obsidian/obsidian-open-diagnostic-context";
import { kmindZenObsidianLicenseStore } from "../runtime/license/license-store";

const EMAIL_KEY = "kmind-zen:diagnostic-email";

export function ObsidianOpenDiagnostic(props: { app: App; file: TFile; error: Error; attempt: ObsidianOpenAttempt }) {
  const diagnostic = useMemo(() => collectOpenDiagnostic({ host: "obsidian", surface: "project", error: props.error, context: props.attempt.context,
    build: __KMIND_ZEN_DIAGNOSTIC_BUILD__, environment: diagnosticEnvironment(globalThis.navigator?.userAgent ?? "", (globalThis as typeof globalThis & { process?: { versions?: { electron?: string; node?: string } } }).process?.versions),
    pluginVersion: __KMIND_ZEN_APP_VERSION__, coreVersion: __KMIND_ZEN_CORE_VERSION__, hostVersion: apiVersion,
    platform: Platform.isMobile ? "mobile" : "desktop" }), [props.error, props.attempt]);
  const readSource = useMemo(() => createObsidianDiagnosticSource(props.app, props.file, props.attempt), [props.app, props.file, props.attempt]);
  const exporter = useMemo(() => createObsidianDiagnosticExporter(createObsidianFilesPort({ app: props.app, baseFile: props.file })), [props.app, props.file]);
  const contact = useMemo<DiagnosticContactPort>(() => {
    const envelope = kmindZenObsidianLicenseStore.getLease();
    const certificate = diagnosticCertificate(envelope);
    const hostAccountId = certificate ? kmindZenObsidianLicenseStore.getDevicePubKeyB64() || null : null;
    return {
      certificate, hostAccountId,
      hasValidAuthorization() {
        if (!certificate || !hostAccountId || envelope !== kmindZenObsidianLicenseStore.getLease()) return false;
        const snapshot = kmindZenObsidianLicenseStore.getSnapshot();
        const time = Math.max(Date.now(), snapshot.effectiveNowMs);
        return snapshot.status === "active" && snapshot.payload !== null && snapshot.payload.leaseExpiresAtMs > time
          && (snapshot.payload.expiresAtMs == null || snapshot.payload.expiresAtMs > time);
      },
      async loadEmail() {
        const email: unknown = props.app.loadLocalStorage(EMAIL_KEY);
        return typeof email === "string" ? email : null;
      },
      async saveEmail(email) { props.app.saveLocalStorage(EMAIL_KEY, email); },
    };
  }, [props.app]);
  const locale = resolveObsidianLocale();
  const exportHint = locale.startsWith("zh") ? "诊断 ZIP 会新建在导图所在的文件夹，可能随 Obsidian 库同步。" : "The ZIP is created in the map’s folder and may sync with your Obsidian vault.";
  return <OpenDiagnosticPanel diagnostic={diagnostic} readSource={readSource} contact={contact} exporter={exporter} exportHint={exportHint} apiBase={__KMIND_ZEN_API_BASE__} locale={locale} />;
}
