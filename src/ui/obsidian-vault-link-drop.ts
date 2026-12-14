import type { KmindApp } from "@kmind/app";
import { findKmindIdentityWithinBoundary, findKmindInteractionBoundary, isNodeLike, readKmindDomIdentity } from "@kmind/editor-react";
import type { Plugin, Vault } from "obsidian";

import { OBSIDIAN_URI_LIST_TYPE, resolveObsidianVaultLinkDrop } from "./obsidian-vault-link-drop-policy";

function readUriList(transfer: DataTransfer | null): string {
  return transfer?.types.includes(OBSIDIAN_URI_LIST_TYPE) ? transfer.getData(OBSIDIAN_URI_LIST_TYPE) : "";
}

export function registerObsidianVaultLinkDrag(plugin: Plugin): () => string {
  let uriList = "";
  const documents = new Set<Document>();
  const onDragStart = (event: DragEvent) => {
    uriList = readUriList(event.dataTransfer);
  };
  const clearDrag = () => { uriList = ""; };
  const listen = (doc: Document) => {
    if (documents.has(doc)) return;
    documents.add(doc);
    // Obsidian fills the payload at the source. Native dragover only exposes the MIME types.
    doc.addEventListener("dragstart", onDragStart);
    doc.addEventListener("dragend", clearDrag, true);
    doc.addEventListener("drop", clearDrag, true);
  };
  const unlisten = (doc: Document) => {
    documents.delete(doc);
    doc.removeEventListener("dragstart", onDragStart);
    doc.removeEventListener("dragend", clearDrag, true);
    doc.removeEventListener("drop", clearDrag, true);
  };

  listen(document);
  const { workspace } = plugin.app;
  workspace.iterateAllLeaves((leaf) => listen(leaf.view.containerEl.ownerDocument));
  plugin.registerEvent(workspace.on("window-open", (win) => listen(win.doc)));
  plugin.registerEvent(workspace.on("window-close", (win) => {
    unlisten(win.doc);
    clearDrag();
  }));
  plugin.register(() => {
    for (const doc of documents) unlisten(doc);
    clearDrag();
  });
  return () => uriList;
}

export function observeObsidianVaultLinkDrops(args: {
  container: HTMLElement;
  app: Pick<KmindApp, "getSnapshot" | "dispatch" | "isCommandEnabled">;
  vault: Pick<Vault, "getName">;
  getDragUriList: () => string;
  onError: (error: unknown) => void;
}): () => void {
  const { container, app, vault } = args;
  const doc = container.ownerDocument;
  const hint = doc.createElement("div");
  hint.setAttribute("aria-hidden", "true");
  Object.assign(hint.style, {
    position: "absolute",
    pointerEvents: "none",
    boxSizing: "border-box",
    border: "2px solid var(--interactive-accent, #2563eb)",
    borderRadius: "6px",
    background: "color-mix(in srgb, var(--interactive-accent, #2563eb) 10%, transparent)",
    zIndex: "80",
  });
  let highlightedNode: Element | null = null;
  const clearHint = () => {
    highlightedNode = null;
    hint.remove();
  };

  const resolveDrop = (event: DragEvent, uriList: string) => {
    const transfer = event.dataTransfer;
    if (!uriList || !transfer?.types.includes(OBSIDIAN_URI_LIST_TYPE)) return null;
    const target = doc.elementFromPoint(event.clientX, event.clientY);
    const boundary = findKmindInteractionBoundary(target);
    if (!boundary || !container.contains(boundary)) return null;
    const node = findKmindIdentityWithinBoundary({ boundary, target, kind: "node" });
    if (!node) return null;
    const drop = resolveObsidianVaultLinkDrop({
      types: transfer.types,
      uriList,
      vaultName: vault.getName(),
      nodeId: readKmindDomIdentity(node, "node"),
      readOnly: app.getSnapshot().editor.viewModes.readOnly.value,
    });
    if (!drop || !app.isCommandEnabled("node.link.addExternal", { nodeId: drop.nodeId })) return null;
    return { transfer, boundary, node, ...drop };
  };

  const onDragOver = (event: DragEvent) => {
    const drop = resolveDrop(event, args.getDragUriList());
    if (!drop) {
      clearHint();
      return;
    }
    event.preventDefault();
    drop.transfer.dropEffect = "link";

    const canvasRect = drop.boundary.getBoundingClientRect();
    const nodeRect = drop.node.getBoundingClientRect();
    const padding = 4;
    Object.assign(hint.style, {
      left: `${nodeRect.left - canvasRect.left - padding}px`,
      top: `${nodeRect.top - canvasRect.top - padding}px`,
      width: `${nodeRect.width + padding * 2}px`,
      height: `${nodeRect.height + padding * 2}px`,
    });
    if (hint.parentElement !== drop.boundary) drop.boundary.append(hint);
    highlightedNode = drop.node;
  };
  const onDragLeave = (event: DragEvent) => {
    if (!isNodeLike(event.relatedTarget) || !highlightedNode?.contains(event.relatedTarget)) clearHint();
  };
  const onDrop = (event: DragEvent) => {
    clearHint();
    const drop = resolveDrop(event, readUriList(event.dataTransfer));
    if (!drop) return;

    event.preventDefault();
    event.stopPropagation();
    void Promise.all(drop.links.map((link) => app.dispatch("node.link.addExternal", { nodeId: drop.nodeId, ...link })))
      .catch(args.onError);
  };

  container.addEventListener("dragover", onDragOver, true);
  container.addEventListener("dragleave", onDragLeave, true);
  container.addEventListener("drop", onDrop, true);
  doc.addEventListener("dragend", clearHint, true);
  return () => {
    container.removeEventListener("dragover", onDragOver, true);
    container.removeEventListener("dragleave", onDragLeave, true);
    container.removeEventListener("drop", onDrop, true);
    doc.removeEventListener("dragend", clearHint, true);
    clearHint();
  };
}
