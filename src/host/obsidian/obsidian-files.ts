import { FuzzySuggestModal, Notice, Platform, normalizePath, type App, type TFile } from "obsidian";

import { PROJECT_RECOVERY_INPUT_LIMITS, ProjectRecoveryError, type FilesPort } from "@kmind/app";

import { createObsidianUiI18n } from "../../i18n/ui-i18n";
import { bytesToArrayBuffer } from "../../storage/array-buffer";
import { createObsidianDialogPort } from "./obsidian-dialog";
import { obsidianRecoverySourceFormat, type ObsidianRecoverySourceFile } from "./obsidian-project-recovery";

function normalizeVaultPath(path: string): string {
  return String(path ?? "").replace(/\\/g, "/").replace(/^\/+/, "");
}

function sanitizeFileName(name: string): string {
  const trimmed = String(name ?? "").trim() || "download.bin";
  return trimmed.replace(/[\\/]+/g, "_");
}

function splitBaseExt(fileName: string): { base: string; ext: string } {
  const normalized = sanitizeFileName(fileName);
  const dot = normalized.lastIndexOf(".");
  if (dot <= 0 || dot === normalized.length - 1) return { base: normalized, ext: "" };
  return { base: normalized.slice(0, dot), ext: normalized.slice(dot + 1) };
}

async function createUniqueFilePath(app: App, dir: string, fileName: string): Promise<string> {
  const normalizedDir = normalizeVaultPath(dir).replace(/\/+$/g, "");
  const safeName = sanitizeFileName(fileName);
  const { base, ext } = splitBaseExt(safeName);
  const withExt = (candidateBase: string) => (ext ? `${candidateBase}.${ext}` : candidateBase);
  const join = (candidate: string) => (normalizedDir ? `${normalizedDir}/${candidate}` : candidate);

  const first = join(withExt(base));
  if (!app.vault.getAbstractFileByPath(first)) return first;

  for (let i = 2; i < 1000; i += 1) {
    const candidate = join(withExt(`${base} (${i})`));
    if (!app.vault.getAbstractFileByPath(candidate)) return candidate;
  }

  return join(withExt(`${base}-${Date.now()}`));
}

function pickDeviceFile(accept: readonly string[], multiple: boolean): Promise<File | null> {
  const ownerDocument = activeDocument;
  const input = ownerDocument.createElement("input");
  input.type = "file";
  input.accept = accept.join(",");
  input.multiple = multiple;
  input.style.display = "none";

  return new Promise((resolve) => {
    const finish = (file: File | null) => {
      input.remove();
      resolve(file);
    };
    input.addEventListener("cancel", () => finish(null), { once: true });
    input.addEventListener("change", () => finish(input.files?.[0] ?? null), { once: true });
    ownerDocument.body.appendChild(input);
    input.click();
  });
}

class RecoverySourceModal extends FuzzySuggestModal<string | null> {
  private readonly translate = createObsidianUiI18n().t;

  constructor(
    app: App,
    private readonly paths: string[],
    private readonly choose: (path: string | null) => void,
    private readonly cancel: () => void,
  ) {
    super(app);
    this.setPlaceholder(this.translate("obsidian.recovery.picker.search"));
  }

  override getItems(): (string | null)[] { return [null, ...this.paths]; }
  override getItemText(path: string | null): string { return path ?? this.translate("obsidian.recovery.picker.device"); }
  override onChooseItem(path: string | null): void { this.choose(path); }

  /** Obsidian closes a SuggestModal immediately before calling its selection handler. */
  override onClose(): void {
    super.onClose();
    queueMicrotask(this.cancel);
  }
}

async function listRecoveryVaultPaths(vault: App["vault"]): Promise<string[]> {
  const paths = new Set(vault.getFiles().map((file) => file.path).filter(obsidianRecoverySourceFormat));
  const projects = ".kmind-zen/projects";
  const adapter = vault.adapter;
  if (await adapter.exists(projects)) {
    for (const project of (await adapter.list(projects)).folders) {
      const history = `${project}/history`;
      if (!await adapter.exists(history)) continue;
      for (const folder of (await adapter.list(history)).folders) {
        if (folder !== `${history}/checkpoints` && folder !== `${history}/conflicts`) continue;
        for (const path of (await adapter.list(folder)).files) {
          if (obsidianRecoverySourceFormat(path)) paths.add(path);
        }
      }
    }
  }
  return [...paths];
}

function assertRecoverySourceSize(size: number): void {
  if (size > PROJECT_RECOVERY_INPUT_LIMITS.sourceFileBytes) {
    throw new ProjectRecoveryError({ code: "source-too-large", stage: "read" });
  }
}

async function readDeviceRecoverySource(): Promise<ObsidianRecoverySourceFile | null> {
  const file = await pickDeviceFile([], false);
  if (!file) return null;
  if (!obsidianRecoverySourceFormat(file.name)) {
    new Notice(createObsidianUiI18n().t("obsidian.recovery.source.unsupported"));
    return null;
  }
  assertRecoverySourceSize(file.size);
  return { name: file.name, bytes: new Uint8Array(await file.arrayBuffer()) };
}

async function readVaultRecoverySource(adapter: App["vault"]["adapter"], path: string): Promise<ObsidianRecoverySourceFile> {
  const stat = await adapter.stat(path);
  if (!stat || stat.type !== "file") throw new ProjectRecoveryError({ code: "source-read-failed", stage: "read" });
  assertRecoverySourceSize(stat.size);
  return { name: path.slice(path.lastIndexOf("/") + 1), bytes: new Uint8Array(await adapter.readBinary(path)) };
}

export function createObsidianRecoverySourcePicker(app: App): () => Promise<ObsidianRecoverySourceFile | null> {
  return async () => {
    const paths = await listRecoveryVaultPaths(app.vault);
    return new Promise((resolve) => {
      const modal = new RecoverySourceModal(app, paths, (path) => {
        resolve(path === null ? readDeviceRecoverySource() : readVaultRecoverySource(app.vault.adapter, path));
      }, () => resolve(null));
      modal.open();
    });
  };
}

function createVaultRecoveryDestinationPicker({ app, baseFile }: { app: App; baseFile: TFile }): NonNullable<FilesPort["chooseRecoveryFile"]> {
  const vault = app.vault;
  const adapter = vault.adapter;
  return async ({ name }) => {
    const translate = createObsidianUiI18n().t;
    const parent = baseFile.parent?.path;
    const selected = await createObsidianDialogPort(app).prompt({
      title: translate("obsidian.recovery.destination.title"),
      message: translate("obsidian.recovery.destination.path"),
      initialValue: parent && parent !== "/" ? `${parent}/${name}` : name,
    });
    if (selected === null) return null;
    const rawPath = selected.trim();
    if (/[\\<>:"|?*\u0000-\u001f]/u.test(rawPath) || rawPath.split("/").some((part) => !part || part.startsWith("."))) {
      throw new ProjectRecoveryError({ code: "save-location-unavailable", stage: "delivery" });
    }
    const path = normalizePath(rawPath);
    const separator = path.lastIndexOf("/");
    const directory = separator < 0 ? "" : path.slice(0, separator + 1);
    const fileName = path.slice(separator + 1);
    if (directory && !vault.getFolderByPath(path.slice(0, separator))) {
      throw new ProjectRecoveryError({ code: "save-location-unavailable", stage: "delivery" });
    }

    const destinationExists = () => new ProjectRecoveryError({ code: "destination-exists", stage: "delivery" });
    let used = false;
    return { fileName, location: path, writer: {
      async createNew({ bytes }) {
        if (used) throw new ProjectRecoveryError({ code: "writer-failed", stage: "delivery" });
        used = true;
        if (await adapter.exists(path)) throw destinationExists();
        const temporaryPath = `${directory}kmind-recovery-${crypto.randomUUID()}.tmp`;
        const staged = await vault.createBinary(temporaryPath, bytesToArrayBuffer(bytes));
        const exclusiveCopy = Platform.isDesktopApp;
        try {
          if (exclusiveCopy) await adapter.copy(temporaryPath, path);
          else await vault.rename(staged, path);
        } catch (error) {
          const occupied = exclusiveCopy
            ? error && typeof error === "object" && "code" in error && error.code === "EEXIST"
            : staged.path === temporaryPath && await adapter.exists(path) && await adapter.exists(temporaryPath);
          if (!occupied) throw error;
          await adapter.remove(temporaryPath);
          throw destinationExists();
        }
        if (exclusiveCopy) await adapter.remove(temporaryPath);
        return { readBack: async () => new Uint8Array(await adapter.readBinary(path)) };
      },
    } };
  };
}

export function createObsidianFilesPort(args: { app: App; baseFile: TFile }): FilesPort {
  return {
    chooseRecoveryFile: createVaultRecoveryDestinationPicker(args),
    async openFile({ accept, multiple }) {
      const file = await pickDeviceFile(accept, multiple === true);
      return file === null ? null : { name: file.name, bytes: new Uint8Array(await file.arrayBuffer()) };
    },

    async downloadFile({ name, bytes }) {
      const parentDir = args.baseFile.parent?.path ?? "";
      const path = await createUniqueFilePath(args.app, parentDir, name);
      const created = await args.app.vault.createBinary(path, bytesToArrayBuffer(bytes));
      const t = createObsidianUiI18n().t;
      new Notice(t("obsidian.notice.exported", { path: created.path }));
    },
  };
}
