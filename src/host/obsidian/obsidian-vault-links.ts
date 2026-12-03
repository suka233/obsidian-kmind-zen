export const OBSIDIAN_VAULT_LINK_ICON_ID = "kmind-icon://builtin/brand/obsidian";
export const OBSIDIAN_VAULT_LINK_HOVER_SOURCE = "kmind-zen";

export type ObsidianVaultLink = {
  vault: string | null;
  linkpath: string;
  subpath: string;
};

export function obsidianVaultLinkPath(path: string): string {
  return path.replace(/\.md$/i, "");
}

export function buildObsidianVaultLink(path: string, subpath = ""): string {
  return `obsidian://open?file=${encodeURIComponent(obsidianVaultLinkPath(path) + subpath)}`;
}

export function parseObsidianVaultLink(url: string): ObsidianVaultLink | null {
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return null;
  }
  if (parsed.protocol !== "obsidian:" || parsed.hostname !== "open" || parsed.port
    || parsed.username || parsed.password || (parsed.pathname && parsed.pathname !== "/")) return null;

  const [file, ...otherFiles] = parsed.searchParams.getAll("file");
  const [vault, ...otherVaults] = parsed.searchParams.getAll("vault");
  if (!file || file.startsWith("#") || otherFiles.length || otherVaults.length) return null;
  const separator = file.indexOf("#");
  return {
    vault: vault ?? null,
    linkpath: separator < 0 ? file : file.slice(0, separator),
    subpath: separator < 0 ? "" : file.slice(separator),
  };
}

export function isCurrentObsidianVaultLink(link: ObsidianVaultLink, vaultName: string): boolean {
  return !link.vault || link.vault === vaultName;
}

export function normalizeObsidianVaultLink(url: string, vaultName: string): string {
  const link = parseObsidianVaultLink(url);
  return link && isCurrentObsidianVaultLink(link, vaultName) ? buildObsidianVaultLink(link.linkpath, link.subpath) : url;
}

export function parseObsidianUriList(text: string): string[] {
  const list = text.trimEnd();
  return list ? list.split(/\r\n?|\n/u).map((line) => line.trim()) : [];
}
