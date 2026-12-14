import { buildWikilinkInlineContent, splitWikilinkAddress } from "@kmind/app";
import type { KmindPasteContentTransform } from "@kmind/editor-react";

import { buildObsidianVaultLink } from "./obsidian-vault-links";

export function createObsidianPasteContentTransform(
  sourceFile: { path: string },
  getFirstLinkpathDest: (linkpath: string, sourcePath: string) => { path: string } | null,
): KmindPasteContentTransform {
  const resolveHref = (address: string): string | null => {
    if (!address) return null;
    const { target, subpath } = splitWikilinkAddress(address.normalize("NFC"));
    const destination = getFirstLinkpathDest(target, sourceFile.path);
    return destination && buildObsidianVaultLink(destination.path, subpath);
  };

  return {
    transformText: (text) => buildWikilinkInlineContent(text, ({ target, subpath, alias }) => {
      const address = `${target}${subpath}`.trim();
      const href = resolveHref(address);
      if (!href) return null;
      // Obsidian's reading view joins the written path and subpath with " > ".
      return { href, text: alias?.trim() || address.split("#").filter(Boolean).join(" > ").trim() };
    }),
    transformHtml: (body) => {
      let converted = false;
      for (const anchor of body.querySelectorAll("a.internal-link[data-href]")) {
        const href = resolveHref(anchor.getAttribute("data-href")!.trim());
        if (href) {
          anchor.setAttribute("href", href);
          converted = true;
        } else {
          anchor.removeAttribute("href");
        }
      }
      return converted;
    },
  };
}
