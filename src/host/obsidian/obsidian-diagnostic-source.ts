import { DiagnosticSendError, type DiagnosticSource, type DiagnosticProjectInput, type DiagnosticCancellation } from "@kmind/app";
import type { App, TFile } from "obsidian";
import { resolveObsidianSafetyDirectory, resolveObsidianRetryArchiveDirectory } from "./obsidian-safe-project-write";
import type { ObsidianOpenAttempt } from "./obsidian-open-diagnostic-context";

export function readObsidianDiagnosticFile(app: App, path: string, file?: TFile) {
  return async (maxBytes: number, cancellation: DiagnosticCancellation) => {
    const check = () => {
      if (cancellation.cancelled) throw new DiagnosticSendError("cancelled");
      if (file && (file.path !== path || app.vault.getAbstractFileByPath(path) !== file)) throw new DiagnosticSendError("source-changed");
    };
    check();
    const before = await app.vault.adapter.stat(path);
    check();
    if (!before || before.type !== "file") throw new DiagnosticSendError("source-unavailable");
    if (before.size > maxBytes) throw new DiagnosticSendError("attachment-too-large");
    const bytes = new Uint8Array(await app.vault.adapter.readBinary(path));
    check();
    const after = await app.vault.adapter.stat(path);
    check();
    if (!after || after.type !== "file" || before.size !== after.size || before.mtime !== after.mtime || before.ctime !== after.ctime || bytes.length !== after.size) {
      throw new DiagnosticSendError("source-changed");
    }
    return bytes;
  };
}

export function createObsidianDiagnosticSource(app: App, file: TFile, attempt: ObsidianOpenAttempt): DiagnosticSource {
  const { context, assetPaths } = attempt;
  const path = context.filePath!;
  const adapter = app.vault.adapter;
  return async function* (cancellation) {
    const makeFile = (path: string, size: number | null): DiagnosticProjectInput => (
      { path, size, read: readObsidianDiagnosticFile(app, path) }
    );
    async function* list(dir: string, optional: boolean): AsyncGenerator<DiagnosticProjectInput> {
      let entries: Awaited<ReturnType<typeof adapter.list>>;
      try {
        if (optional && !await adapter.exists(dir)) return;
        entries = await adapter.list(dir);
      } catch (error) {
        yield { path: dir, size: null, status: "directory-read-failed", error: error instanceof Error ? error.message : String(error) };
        return;
      }
      for (const path of [...entries.files, ...entries.folders]) {
        // Obsidian's list reports vault-relative children. Keep traversal inside that directory.
        const name = path.slice(dir.length + 1);
        if (!path.startsWith(`${dir}/`) || !name || /[/\\]/.test(name) || name === "." || name === "..") {
          throw new DiagnosticSendError("source-unavailable");
        }
      }
      for (const path of entries.files) yield makeFile(path, null);
      for (const dir of entries.folders) yield* list(dir, false);
    }
    yield { path, size: context.files.svg.size, read: readObsidianDiagnosticFile(app, path, file) };
    if (context.projectDirectory) yield* list(context.projectDirectory, true);
    yield* list(await resolveObsidianSafetyDirectory(path), true);
    yield* list(await resolveObsidianRetryArchiveDirectory(path), true);
    for (const [path, size] of assetPaths) yield makeFile(path, size);
  };
}
