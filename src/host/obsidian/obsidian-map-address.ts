export const OBSIDIAN_MAP_PROTOCOL_ACTION = "kmind-zen";

const MAP_ADDRESS_PREFIX = `obsidian://${OBSIDIAN_MAP_PROTOCOL_ACTION}?`;

export type ObsidianMapTarget = { docId?: string | undefined; nodeId?: string | undefined };
export type ObsidianMapAddress = ObsidianMapTarget & { file: string };

function encodeTarget({ docId, nodeId }: ObsidianMapTarget): string[] {
  const pairs: string[] = [];
  if (docId !== undefined) pairs.push(`doc=${encodeURIComponent(docId)}`);
  if (nodeId !== undefined) pairs.push(`node=${encodeURIComponent(nodeId)}`);
  return pairs;
}

function parseEncodedParameters(query: string): Record<string, string> | null {
  if (query.includes("#")) return null;
  const parameters = new Map<string, string>();
  try {
    for (const pair of query.split("&")) {
      const separator = pair.indexOf("=");
      if (separator < 1) return null;
      const key = decodeURIComponent(pair.slice(0, separator));
      const value = decodeURIComponent(pair.slice(separator + 1));
      if (parameters.has(key)) return null;
      parameters.set(key, value);
    }
  } catch {
    return null;
  }
  return Object.fromEntries(parameters);
}

function parseTargetParameters({ doc, node, ...other }: Readonly<Record<string, string | undefined>>): ObsidianMapTarget | null {
  if (Object.keys(other).length > 0 || doc?.trim() === "" || node?.trim() === "") return null;
  return {
    ...(doc === undefined ? {} : { docId: doc }),
    ...(node === undefined ? {} : { nodeId: node }),
  };
}

export function buildObsidianMapAddress({ file, ...target }: ObsidianMapAddress): string {
  return MAP_ADDRESS_PREFIX + [`file=${encodeURIComponent(file)}`, ...encodeTarget(target)].join("&");
}

export function parseObsidianMapAddress(url: string): ObsidianMapAddress | null {
  if (!url.startsWith(MAP_ADDRESS_PREFIX)) return null;
  const parameters = parseEncodedParameters(url.slice(MAP_ADDRESS_PREFIX.length));
  return parameters ? parseObsidianMapAddressParameters(parameters) : null;
}

/** Obsidian's protocol handler receives parameters that have already been decoded. */
export function parseObsidianMapAddressParameters({ file, ...target }: Readonly<Record<string, string | undefined>>): ObsidianMapAddress | null {
  if (!file?.trim()) return null;
  const parsedTarget = parseTargetParameters(target);
  return parsedTarget ? { file, ...parsedTarget } : null;
}

export function buildObsidianMapEmbedSubpath(target: ObsidianMapTarget): string {
  const pairs = encodeTarget(target);
  return pairs.length > 0 ? "#" + pairs.join("&") : "";
}

export function parseObsidianMapEmbedSubpath(subpath: string): ObsidianMapTarget | null {
  if (subpath === "") return {};
  if (!subpath.startsWith("#")) return null;
  const parameters = parseEncodedParameters(subpath.slice(1));
  return parameters ? parseTargetParameters(parameters) : null;
}
