import {
  buildObsidianVaultLink,
  isCurrentObsidianVaultLink,
  obsidianVaultLinkPath,
  parseObsidianUriList,
  parseObsidianVaultLink,
} from "../host/obsidian/obsidian-vault-links";

export const OBSIDIAN_URI_LIST_TYPE = "text/uri-list";

export function resolveObsidianVaultLinkDrop(args: {
  types: readonly string[];
  uriList: string;
  vaultName: string;
  nodeId: string | null;
  readOnly: boolean;
}): { nodeId: string; links: { url: string; label: string }[] } | null {
  if (args.readOnly || !args.nodeId || !args.types.includes(OBSIDIAN_URI_LIST_TYPE)) return null;
  const urls = parseObsidianUriList(args.uriList);
  if (!urls.length) return null;

  const links: { url: string; label: string }[] = [];
  for (const url of urls) {
    const link = parseObsidianVaultLink(url);
    if (!link || !isCurrentObsidianVaultLink(link, args.vaultName)) return null;
    const fileName = link.linkpath.slice(link.linkpath.lastIndexOf("/") + 1);
    links.push({
      url: buildObsidianVaultLink(link.linkpath, link.subpath),
      label: obsidianVaultLinkPath(fileName),
    });
  }
  return { nodeId: args.nodeId, links };
}
