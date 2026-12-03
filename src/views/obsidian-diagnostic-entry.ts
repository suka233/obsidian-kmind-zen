import type { TFile, WorkspaceLeaf } from "obsidian";

type Opening = { file: TFile; entry: string };
const openings = new WeakMap<WorkspaceLeaf | TFile, Opening>();

export async function withObsidianOpenEntry<T>(key: WorkspaceLeaf | TFile, file: TFile, entry: string, open: () => Promise<T>): Promise<T> {
  const opening = { file, entry };
  openings.set(key, opening);
  try { return await open(); }
  finally { if (openings.get(key) === opening) openings.delete(key); }
}

export function takeObsidianOpenEntry(leaf: WorkspaceLeaf, file: TFile, hostEntry: string) {
  for (const key of [leaf, file]) {
    const opening = openings.get(key);
    if (opening?.file === file) {
      openings.delete(key);
      return opening.entry;
    }
  }
  return hostEntry;
}

export function openObsidianFileFrom(leaf: WorkspaceLeaf, file: TFile, entry: string, options?: Parameters<WorkspaceLeaf["openFile"]>[1]) {
  return withObsidianOpenEntry(leaf, file, entry, () => leaf.openFile(file, options));
}
