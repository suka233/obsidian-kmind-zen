import { unsafeGetKmindAppInternal, type KmindAppSnapshot, type KmindFeature } from "@kmind/app";
import type { FileManager, TFile } from "obsidian";

import {
  buildObsidianMapAddress,
  buildObsidianMapEmbedSubpath,
  type ObsidianMapTarget,
} from "../host/obsidian/obsidian-map-address";

export const OBSIDIAN_COPY_MAP_EMBED_COMMAND_ID = "obsidian.map.copyEmbed";

export function buildObsidianMapEmbedText(fileManager: Pick<FileManager, "generateMarkdownLink">, file: TFile, target: ObsidianMapTarget): string {
  return "!" + fileManager.generateMarkdownLink(file, "", buildObsidianMapEmbedSubpath(target));
}

function resolveMapTarget(snapshot: KmindAppSnapshot): ObsidianMapTarget | null {
  const { activeId } = snapshot.documents;
  if (!activeId || snapshot.editor.activeCore?.id !== activeId) return null;
  return activeId === (snapshot.navigation.rootId ?? activeId) ? {} : { docId: activeId };
}

function resolveNodeTarget(snapshot: KmindAppSnapshot, args: unknown) {
  const map = resolveMapTarget(snapshot);
  const { activeCore, selection } = snapshot.editor;
  const requestedNodeId = (args as { nodeId?: unknown } | undefined)?.nodeId;
  const nodeId = typeof requestedNodeId === "string" ? requestedNodeId : selection?.type === "node" ? selection.id : null;
  if (!map || !activeCore || !nodeId || !Object.hasOwn(activeCore.getState().document.nodes, nodeId)) return null;
  return { ...map, nodeId };
}

export function createObsidianNodeLinksFeature({ file, fileManager, notify }: {
  file: TFile;
  fileManager: Pick<FileManager, "generateMarkdownLink">;
  notify: (message: string) => void;
}): KmindFeature {
  return {
    id: "obsidian.node-links",
    register(app) {
      const internal = unsafeGetKmindAppInternal(app);
      const t = app.i18n.t;
      const embedText = (target: ObsidianMapTarget) => buildObsidianMapEmbedText(fileManager, file, target);
      const nodeActions = [
        {
          id: "obsidian.node.copyLink",
          title: t("obsidian.nodeLinks.copyLink"),
          copied: t("obsidian.nodeLinks.linkCopied"),
          text: (target: ObsidianMapTarget) => buildObsidianMapAddress({ file: file.path, ...target }),
        },
        {
          id: "obsidian.node.copyEmbed",
          title: t("obsidian.nodeLinks.copyEmbed"),
          copied: t("obsidian.nodeLinks.embedCopied"),
          text: embedText,
        },
      ].map((action) => ({ ...action, resolve: resolveNodeTarget }));
      const mapEmbedAction = {
        id: OBSIDIAN_COPY_MAP_EMBED_COMMAND_ID,
        title: t("obsidian.nodeLinks.copyMapEmbed"),
        copied: t("obsidian.nodeLinks.embedCopied"),
        text: embedText,
        resolve: resolveMapTarget,
      };

      for (const action of [...nodeActions, mapEmbedAction]) {
        internal.registerCommand({
          id: action.id,
          title: action.title,
          isEnabled: (ctx, args) => Boolean(ctx.host.ports.clipboard && action.resolve(ctx.getSnapshot(), args)),
          async run(ctx, args) {
            const target = action.resolve(ctx.getSnapshot(), args);
            const clipboard = ctx.host.ports.clipboard;
            if (!target || !clipboard) return;

            try {
              await clipboard.writeText(action.text(target));
              notify(action.copied);
            } catch (error) {
              notify(t("obsidian.nodeLinks.copyFailed", { message: error instanceof Error ? error.message : String(error) }));
            }
          },
        });
      }

      internal.registerContextMenu({
        id: "context-menu.node.obsidian.links",
        scope: "node",
        order: 10.2,
        items: ({ snapshot, target }) => {
          const resolved = resolveNodeTarget(snapshot, target?.kind === "node" ? { nodeId: target.nodeId } : undefined);
          if (!resolved) return [];
          return [
            { kind: "separator", id: "sep-obsidian-node-links" },
            ...nodeActions.map(({ id, title }) => ({
              kind: "command" as const,
              id,
              title,
              commandId: id,
              args: { nodeId: resolved.nodeId },
            })),
          ];
        },
      });

      internal.registerContextMenu({
        id: "context-menu.canvas.obsidian.embed",
        scope: "canvas",
        order: 10.2,
        items: ({ snapshot }) =>
          resolveMapTarget(snapshot)
            ? [
                { kind: "separator", id: "sep-obsidian-map-embed" },
                { kind: "command", id: mapEmbedAction.id, title: mapEmbedAction.title, commandId: mapEmbedAction.id },
              ]
            : [],
      });
    },
  };
}
