import type { MindMapRichTextSlashMenuItem } from "@kmind/editor-react";
import type { CachedMetadata, TFile } from "obsidian";

import { buildObsidianVaultLink, OBSIDIAN_VAULT_LINK_ICON_ID, obsidianVaultLinkPath } from "../host/obsidian/obsidian-vault-links";

type VaultFile = Pick<TFile, "path" | "name" | "basename" | "extension" | "stat">;
type FuzzySearch = (text: string) => { score: number } | null;

export function rankObsidianVaultFiles<File extends VaultFile>(files: readonly File[], search: FuzzySearch): File[] {
  return files.flatMap((file) => {
    const pathMatch = search(file.path);
    const nameMatch = search(obsidianVaultLinkPath(file.name));
    if (!pathMatch && !nameMatch) return [];
    const score = Math.max(pathMatch?.score ?? -Infinity, nameMatch?.score ?? -Infinity);
    return [{ file, score }];
  }).sort((left, right) => right.score - left.score || right.file.stat.mtime - left.file.stat.mtime)
    .map(({ file }) => file);
}

export function findObsidianVaultMarkdownFile<File extends VaultFile>(
  files: readonly File[],
  query: string,
  search: FuzzySearch,
): File | undefined {
  const markdownFiles = files.filter((file) => file.extension.toLowerCase() === "md");
  const path = query.toLowerCase();
  return markdownFiles.find((file) => file.path === query || obsidianVaultLinkPath(file.path) === query)
    ?? markdownFiles.find((file) => file.path.toLowerCase() === path || obsidianVaultLinkPath(file.path).toLowerCase() === path)
    ?? rankObsidianVaultFiles(markdownFiles, search)[0];
}

function linkSuggestion(file: VaultFile, title: string, text: string, subpath = ""): MindMapRichTextSlashMenuItem {
  const href = buildObsidianVaultLink(file.path, subpath);
  const folder = file.path.slice(0, Math.max(0, file.path.lastIndexOf("/")));
  return {
    id: href,
    title,
    description: folder || "/",
    icon: { kind: "builtin", iconId: OBSIDIAN_VAULT_LINK_ICON_ID },
    action: { kind: "insertLink", href, text },
  };
}

export function buildObsidianVaultFileSuggestions(files: readonly VaultFile[], limit: number): MindMapRichTextSlashMenuItem[] {
  return files.slice(0, limit).map((file) => linkSuggestion(file, obsidianVaultLinkPath(file.name), file.basename));
}

export function buildObsidianVaultSubpathSuggestions(args: {
  file: VaultFile;
  metadata: Pick<CachedMetadata, "headings" | "blocks"> | null;
  query: string;
  searchHeading: FuzzySearch | null;
  limit: number;
}): MindMapRichTextSlashMenuItem[] {
  const { file, metadata, query, searchHeading, limit } = args;
  const titles = query.startsWith("^")
    ? Object.keys(metadata?.blocks ?? {}).map((id) => `^${id}`).filter((id) => id.startsWith(query))
    : (metadata?.headings ?? []).map(({ heading }) => heading).filter((heading) => !searchHeading || searchHeading(heading));

  return [...new Set(titles)].slice(0, limit).map((title) =>
    linkSuggestion(file, title, `${file.basename} > ${title}`, `#${title}`),
  );
}
