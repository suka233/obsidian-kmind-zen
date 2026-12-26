import {
  createDocumentFeature,
  createLayoutFeature,
  createMindMapFeature,
  createNodeLinkFeature,
  createNodeUiLayoutFeature,
  createSubMapFeature,
  createThemeFeature,
  createViewModesFeature,
  type DocumentId,
  type KmindFeature,
} from "@kmind/app";

import { OBSIDIAN_NAVIGATION_OPTIONS } from "./feature-options";

export function viewerFeaturePreset({ rootDocId }: { rootDocId: DocumentId }): KmindFeature[] {
  return [
    createDocumentFeature({
      catalog: { mode: "root-only", rootId: rootDocId },
      createIfMissing: false,
      touchLastOpenedAt: false,
      upgradeThemeState: false,
    }),
    createViewModesFeature({ defaults: { get: () => ({ zenMode: false, readOnly: true }) } }),
    createLayoutFeature({ initScope: "none", projectScope: "project-submaps", enableToolbar: false }),
    createMindMapFeature({ defaultLayoutEngine: "tidy" }),
    createSubMapFeature({ ...OBSIDIAN_NAVIGATION_OPTIONS, deferProjectManifestUntilEdit: true }),
    createNodeUiLayoutFeature({ defaultLayout: "card-v1", enableToolbar: false }),
    createNodeLinkFeature({ externalBacklinks: { mode: "eager", scope: "reachable-submaps" } }),
    createThemeFeature(),
  ];
}
