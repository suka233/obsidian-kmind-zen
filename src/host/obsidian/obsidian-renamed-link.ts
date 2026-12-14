import { decodeBase64, readSvgMetadataContent, readZipStore, rewriteDocumentHtmlUrls, type DocumentUrlRewrite } from "@kmind/app";

import { parseObsidianMapAddress } from "./obsidian-map-address";
import { isCurrentObsidianVaultLink, obsidianVaultLinkPath, parseObsidianVaultLink } from "./obsidian-vault-links";

export type ObsidianFileMove = { from: string; to: string };

export function isObsidianMapPath(path: string): boolean {
  return /\.kmindz(?:\.svg)?$/i.test(path);
}

/** Only the path portion of the original file parameter changes. Keep query order and the exact suffix spelling. */
function replaceFileParameter(url: string, path: string, keepSubpath: boolean): string {
  const queryStart = url.indexOf("?") + 1;
  const hash = url.indexOf("#", queryStart);
  const queryEnd = hash < 0 ? url.length : hash;
  const pairs = url.slice(queryStart, queryEnd).split("&");
  const fileIndex = pairs.findIndex((pair) => new URLSearchParams(pair).has("file"));
  const file = pairs[fileIndex]!;
  const equals = file.indexOf("=");
  const subpath = keepSubpath ? file.search(/%23/i) : -1;
  pairs[fileIndex] = file.slice(0, equals + 1) + encodeURIComponent(path) + (subpath < 0 ? "" : file.slice(subpath));
  return url.slice(0, queryStart) + pairs.join("&") + url.slice(queryEnd);
}

/** Obsidian routes a deep link to its vault first. The map address itself uses an exact file path. */
function parseMapFile(url: string, vaultName: string): string | undefined {
  const map = parseObsidianMapAddress(url);
  if (map) return map.file;
  const prefix = "obsidian://kmind-zen?";
  if (!url.startsWith(prefix)) return;
  const pairs = url.slice(prefix.length).split("&");
  const vaultPairs = pairs.filter((pair) => new URLSearchParams(pair).has("vault"));
  if (vaultPairs.length !== 1 || new URLSearchParams(vaultPairs[0]).get("vault") !== vaultName) return;
  return parseObsidianMapAddress(prefix + pairs.filter((pair) => pair !== vaultPairs[0]).join("&"))?.file;
}

export function createObsidianRenameUrlRewrite(moves: readonly ObsidianFileMove[], vaultName: string): DocumentUrlRewrite {
  const byPath = new Map<string, string>();
  const markdownByLinkpath = new Map<string, string>();
  for (const { from, to } of moves) {
    if (from === to) continue;
    byPath.set(from, to);
    const linkpath = obsidianVaultLinkPath(from);
    if (linkpath !== from) markdownByLinkpath.set(linkpath, to);
  }

  return (url) => {
    if (!/^\s*obsidian:\/\//i.test(url)) return url;
    const link = parseObsidianVaultLink(url);
    if (link && isCurrentObsidianVaultLink(link, vaultName)) {
      const next = byPath.get(link.linkpath) ?? markdownByLinkpath.get(link.linkpath);
      if (next) return replaceFileParameter(url, obsidianVaultLinkPath(next), true);
    }
    const mapFile = parseMapFile(url, vaultName);
    const movedMap = mapFile && isObsidianMapPath(mapFile) && byPath.get(mapFile);
    return movedMap ? replaceFileParameter(url, movedMap, false) : url;
  };
}

const possibleUri = /obsidian:|\\u00|&#/i;

/** Scan string tokens only, so JSON's optional escapes do not hide a matching path. */
export function containsRenamedLink(json: string, rewrite: DocumentUrlRewrite): boolean {
  if (!possibleUri.test(json)) return false;
  const delimiters = /["\\]/g;
  let start = -1;
  let escaped = false;
  for (let match = delimiters.exec(json); match !== null; match = delimiters.exec(json)) {
    if (match[0] === "\\") {
      if (start >= 0) {
        escaped = true;
        delimiters.lastIndex++;
      }
      continue;
    }
    if (start < 0) {
      start = match.index;
      escaped = false;
      continue;
    }
    const raw = json.slice(start + 1, match.index);
    const token = start;
    start = -1;
    if (!possibleUri.test(raw)) continue;
    const value = escaped ? JSON.parse(json.slice(token, match.index + 1)) as string : raw;
    if (rewrite(value) !== value || (value.includes("<") && rewriteDocumentHtmlUrls(value, rewrite) !== value)) return true;
  }
  return false;
}

/** Only the document ZIP is opened here. No document JSON, header, resource pack or Yjs is parsed. */
export function projectMayContainRenamedLink(text: string, rewrite: DocumentUrlRewrite): boolean {
  const docs = readSvgMetadataContent(text, "kmindz-docs");
  if (!docs?.trim()) throw new Error("KMind project is missing its document package.");
  const entries = readZipStore(decodeBase64(docs.replace(/\s/g, "")), { copy: false });
  const decoder = new TextDecoder();
  for (const [path, bytes] of entries) {
    if (path !== "manifest.json" && containsRenamedLink(decoder.decode(bytes), rewrite)) return true;
  }
  return false;
}
