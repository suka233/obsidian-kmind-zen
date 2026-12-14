import { createDocumentFromMarkdownOutline } from "@kmind/app";
import { createKmindId, type MindMapDocument, type NodeContentBlock } from "@kmind/core";

import { createEmptyKmindzDocument } from "../../storage/kmindz-svg";
import { buildObsidianVaultLink, obsidianVaultLinkPath } from "./obsidian-vault-links";

type VaultLinkFile = { path: string; name: string };
type GetFirstLinkpathDest = (target: string, sourcePath: string) => VaultLinkFile | null;
type ResolveWikilink = NonNullable<Parameters<typeof createDocumentFromMarkdownOutline>[0]["resolveWikilink"]>;

export function createObsidianNoteWikilinkResolver(
  sourceFile: VaultLinkFile,
  getFirstLinkpathDest: GetFirstLinkpathDest,
): ResolveWikilink {
  return ({ target, subpath, alias }) => {
    const file = target === "" ? sourceFile : getFirstLinkpathDest(target, sourceFile.path);
    if (!file) return null;
    const name = obsidianVaultLinkPath(file.name);
    const heading = subpath.startsWith("#") && !subpath.startsWith("#^") ? subpath.slice(1) : "";
    return {
      href: buildObsidianVaultLink(file.path, subpath),
      text: alias || (heading ? `${name} > ${heading}` : name),
    };
  };
}

export function createDocumentFromObsidianNote(args: {
  markdown: string;
  sourceFile: VaultLinkFile & { basename: string };
  getFirstLinkpathDest: GetFirstLinkpathDest;
}): MindMapDocument {
  const { markdown, sourceFile, getFirstLinkpathDest } = args;
  const result = createDocumentFromMarkdownOutline({
    markdown,
    rootText: sourceFile.basename,
    templateDoc: createEmptyKmindzDocument({ title: sourceFile.basename }),
    resolveWikilink: createObsidianNoteWikilinkResolver(sourceFile, getFirstLinkpathDest),
  });
  if (!result.ok) throw new Error(result.error);

  const { doc } = result;
  const rootId = doc.roots[0];
  const root = rootId ? doc.nodes[rootId] : undefined;
  if (!root || (root.content && root.content.kind !== "blocks")) {
    throw new Error("The Markdown outline returned an invalid root node.");
  }
  const sourceLink: NodeContentBlock = {
    id: createKmindId("links"),
    type: "links",
    region: "top",
    order: 0,
    links: [{
      kind: "external",
      id: createKmindId("link"),
      url: buildObsidianVaultLink(sourceFile.path),
      label: sourceFile.basename,
    }],
  };
  return {
    ...doc,
    nodes: {
      ...doc.nodes,
      [root.id]: {
        ...root,
        content: {
          schemaVersion: 1,
          kind: "blocks",
          blocks: [...(root.content?.blocks ?? []), sourceLink],
        },
      },
    },
  };
}
