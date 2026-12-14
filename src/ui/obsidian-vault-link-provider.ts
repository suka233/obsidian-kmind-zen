import type { MindMapRichTextSlashMenuProvider } from "@kmind/editor-react";
import { prepareFuzzySearch, type App } from "obsidian";

import {
  buildObsidianVaultFileSuggestions,
  buildObsidianVaultSubpathSuggestions,
  findObsidianVaultMarkdownFile,
  rankObsidianVaultFiles,
} from "./obsidian-vault-link-suggestions";

export function createObsidianVaultLinkProvider(app: App, t: (key: string) => string): MindMapRichTextSlashMenuProvider {
  return {
    id: "obsidian.vault-links",
    title: t("obsidian.vaultLinks.suggestions"),
    triggers: ["double-bracket"],
    async provide({ query, limit }) {
      const separator = query.indexOf("#");
      if (separator >= 0) {
        const fileQuery = query.slice(0, separator).trim();
        if (!fileQuery) return [];
        const file = findObsidianVaultMarkdownFile(app.vault.getFiles(), fileQuery, prepareFuzzySearch(fileQuery));
        if (!file) return [];
        const subpathQuery = query.slice(separator + 1).trim();
        return buildObsidianVaultSubpathSuggestions({
          file,
          metadata: app.metadataCache.getFileCache(file),
          query: subpathQuery,
          searchHeading: subpathQuery && !subpathQuery.startsWith("^") ? prepareFuzzySearch(subpathQuery) : null,
          limit,
        });
      }

      const files = query
        ? rankObsidianVaultFiles(app.vault.getFiles(), prepareFuzzySearch(query))
        : app.workspace.getLastOpenFiles().flatMap((path) => {
            const file = app.vault.getFileByPath(path);
            return file ? [file] : [];
          });
      return buildObsidianVaultFileSuggestions(files, limit);
    },
  };
}
