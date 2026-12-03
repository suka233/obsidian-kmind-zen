import type { ExternalPort } from "@kmind/app";
import { findKmindInteractionBoundary, isElementLike, isNodeLike } from "@kmind/editor-react";

import { parseObsidianVaultLink } from "../host/obsidian/obsidian-vault-links";

function findRichTextVaultLink(target: EventTarget | null) {
  if (!isElementLike(target)) return null;
  const anchor = target.closest(".km-node-richtext a[href]");
  if (!anchor) return null;
  const inOutline = Boolean(anchor.closest("[data-km-outline-item]"));
  const inCanvas = findKmindInteractionBoundary(anchor) && !anchor.closest("[data-km-node-richtext-editor-root]");
  if (!inOutline && !inCanvas) return null;
  const url = anchor.getAttribute("href");
  return url && parseObsidianVaultLink(url) ? { anchor, url, inOutline } : null;
}

export function observeObsidianRichTextVaultLinks(container: HTMLElement, external: ExternalPort): () => void {
  const doc = container.ownerDocument;
  const view = doc.defaultView;
  if (!view) return () => {};

  let hover: { anchor: Element; x: number; y: number; timer: number } | null = null;
  const clearHover = () => {
    if (hover) view.clearTimeout(hover.timer);
    hover = null;
  };
  const onClick = (event: MouseEvent) => {
    const link = findRichTextVaultLink(event.target);
    if (!link) return;
    clearHover();
    // The canvas already activates rich-text links through its pointer handler.
    if (!link.inOutline || doc.getSelection()?.isCollapsed === false) return;
    event.preventDefault();
    event.stopPropagation();
    void external.openUrl(link.url);
  };
  const onPointerOver = (event: PointerEvent) => {
    const link = findRichTextVaultLink(event.target);
    if (!link || hover?.anchor === link.anchor || !external.resolveUrlBehavior?.(link.url)?.canPreview) return;
    clearHover();
    const timer = view.setTimeout(() => {
      if (hover?.anchor !== link.anchor || !link.anchor.isConnected) return;
      const target = doc.elementFromPoint(hover.x, hover.y);
      if (target && link.anchor.contains(target)) {
        void external.previewUrl?.({ url: link.url, x: hover.x, y: hover.y });
      }
    }, 1000);
    hover = { anchor: link.anchor, x: event.clientX, y: event.clientY, timer };
  };
  const onPointerMove = (event: PointerEvent) => {
    if (hover) {
      hover.x = event.clientX;
      hover.y = event.clientY;
    }
  };
  const onPointerOut = (event: PointerEvent) => {
    if (hover && (!isNodeLike(event.relatedTarget) || !hover.anchor.contains(event.relatedTarget))) clearHover();
  };

  container.addEventListener("click", onClick, true);
  container.addEventListener("pointerover", onPointerOver);
  container.addEventListener("pointermove", onPointerMove);
  container.addEventListener("pointerout", onPointerOut);
  return () => {
    clearHover();
    container.removeEventListener("click", onClick, true);
    container.removeEventListener("pointerover", onPointerOver);
    container.removeEventListener("pointermove", onPointerMove);
    container.removeEventListener("pointerout", onPointerOut);
  };
}
