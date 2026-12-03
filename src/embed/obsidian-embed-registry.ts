import type { App, Component, TFile } from "obsidian";

export type ObsidianEmbedContext = { app: App; containerEl: HTMLElement };

type EmbedCreator = (context: ObsidianEmbedContext, file: TFile, subpath: string) => Component & {
  loadFile(): void | Promise<void>;
};

type EmbedRegistry = {
  registerExtension(extension: string, creator: EmbedCreator): void;
  unregisterExtension(extension: string): void;
  isExtensionRegistered(extension: string): boolean;
};

type Registration =
  | { ok: true; unregister(): void }
  | { ok: false; reason: "missing-interface" | "occupied" }
  | { ok: false; reason: "error"; message: string };

function isEmbedRegistry(value: unknown): value is EmbedRegistry {
  if (!value || typeof value !== "object") return false;
  const registry = value as Partial<EmbedRegistry>;
  return typeof registry.registerExtension === "function"
    && typeof registry.unregisterExtension === "function"
    && typeof registry.isExtensionRegistered === "function";
}

export function registerObsidianMapEmbeds(registry: unknown, creator: EmbedCreator): Registration {
  if (!isEmbedRegistry(registry)) return { ok: false, reason: "missing-interface" };
  try {
    if (registry.isExtensionRegistered("kmindz")) return { ok: false, reason: "occupied" };
    registry.registerExtension("kmindz", creator);
    return { ok: true, unregister: () => registry.unregisterExtension("kmindz") };
  } catch (error) {
    return { ok: false, reason: "error", message: error instanceof Error ? error.message : String(error) };
  }
}
