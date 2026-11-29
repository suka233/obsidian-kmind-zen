import type { DocumentId, KmindzProjectSvgHeaderV3 } from "@kmind/app";
import { createZipStore, encodeBase64, encodeKmindzProjectV3IntoSvgText, resolveThemePreset } from "@kmind/app";
import { createHostSyncedDocumentThemeState, createDocument, createKmindId, DefaultIdGenerator } from "@kmind/core";
import type { MindMapDocument } from "@kmind/core";

import { sha256Hex, sha256HexFromString } from "./hash";
import { OBSIDIAN_MAP_PLACEHOLDER_SVG } from "./placeholder-preview-svg";

function deepClone<T>(value: T): T {
  const clone = (globalThis as unknown as { structuredClone?: ((v: unknown) => unknown) | undefined }).structuredClone;
  if (typeof clone === "function") return clone(value) as T;
  return JSON.parse(JSON.stringify(value)) as T;
}

function normalizeTitle(title: string): string {
  return String(title ?? "").trim() || "Untitled";
}

export function createEmptyKmindzDocument(args: { title: string }): MindMapDocument {
  const baseDoc = createDocument(new DefaultIdGenerator(), { rootText: normalizeTitle(args.title) });
  const slatePreset = resolveThemePreset("kmind-material-3-slate");
  if (!slatePreset) return baseDoc;
  const theme = createHostSyncedDocumentThemeState({ source: "inline", value: deepClone(slatePreset.theme) });
  return { ...baseDoc, theme };
}

export async function createKmindzTextFromDocument(args: { title: string; doc: MindMapDocument }): Promise<string> {
  const { doc } = args;
  if (doc.roots.length === 0 || doc.superCanvas !== undefined) {
    throw new Error("A new Obsidian map must have a root and no whiteboard.");
  }
  const now = Date.now();
  const rootDocId = createKmindId("doc", { now }) as DocumentId;
  const title = normalizeTitle(args.title);

  const encoder = new TextEncoder();
  const encodeUtf8 = (text: string) => encoder.encode(text);

  const docsManifest = {
    schemaVersion: 1,
    rootDocId,
    documents: [{ id: rootDocId, title, path: `docs/${rootDocId}.json` }],
  };
  const docsZipBytes = createZipStore([
    { path: "manifest.json", bytes: encodeUtf8(JSON.stringify(docsManifest)) },
    { path: `docs/${rootDocId}.json`, bytes: encodeUtf8(JSON.stringify(doc)) },
  ]);
  const docsZipB64 = encodeBase64(docsZipBytes);
  const docsHash = await sha256Hex(docsZipBytes);

  const contentRev = await sha256HexFromString(
    JSON.stringify({
      rootDocId,
      collab: null,
      docs: docsHash,
      assets: null,
    }),
  );

  const header: KmindzProjectSvgHeaderV3 = {
    format: "kmindz-project-svg",
    // A new map has no whiteboard: header 3 with its version 1 docs pack (R56).
    version: 3,
    mapKey: rootDocId,
    rootDocId,
    createdAt: now,
    updatedAt: now,
    lastOpenedAt: now,
    rev: contentRev,
    documentsMeta: {
      [rootDocId]: {
        id: rootDocId,
        title,
        createdAt: now,
        updatedAt: now,
        lastOpenedAt: now,
      },
    },
    hashes: { docs: docsHash },
    host: { kind: "obsidian" },
  };

  return encodeKmindzProjectV3IntoSvgText({ previewSvg: OBSIDIAN_MAP_PLACEHOLDER_SVG, header, docsZipB64 });
}

export async function createEmptyKmindzText(args: { title: string }): Promise<string> {
  return createKmindzTextFromDocument({ title: args.title, doc: createEmptyKmindzDocument(args) });
}
