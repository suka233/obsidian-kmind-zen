import { getProjectManifestV1 } from "@kmind/app";

import type { ObsidianMapTarget } from "../host/obsidian/obsidian-map-address";
import type { ObsidianRuntime } from "../runtime/create-obsidian-runtime";

export async function prepareObsidianEmbedTarget(
  { app, rootDocId }: Pick<ObsidianRuntime, "app" | "rootDocId">,
  target: ObsidianMapTarget,
): Promise<"ready" | "missing-submap" | "missing-node"> {
  const docId = target.docId ?? rootDocId;
  const documents = app.host.ports.documents;
  if (docId !== rootDocId) {
    const root = await documents.get(rootDocId);
    // The host's read path includes maps reachable from the root in this in-memory manifest.
    if (!root || !getProjectManifestV1(root.doc)?.submaps.includes(docId)) return "missing-submap";
  }
  if (docId !== rootDocId || target.nodeId !== undefined) {
    const record = await documents.get(docId);
    if (!record) return "missing-submap";
    if (target.nodeId !== undefined && !Object.hasOwn(record.doc.nodes, target.nodeId)) return "missing-node";
  }

  const snapshot = app.getSnapshot();
  if (snapshot.documents.activeId !== docId && !snapshot.navigation.path.some((entry) => entry.docId === docId)) {
    await app.dispatch("submap.navigateTo", { docId });
    if (app.getSnapshot().documents.activeId !== docId) return "missing-submap";
  }
  return "ready";
}
