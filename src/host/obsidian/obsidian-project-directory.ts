import type { DocumentId } from "@kmind/app";

export function resolveObsidianProjectDirectory(rootDocId: DocumentId): string {
  return `.kmind-zen/projects/${rootDocId}`.replace(/\\/g, "/");
}
