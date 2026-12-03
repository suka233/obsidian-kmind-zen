function parsePixelDimension(value: string | null): number | undefined {
  const text = value?.trim() ?? "";
  if (!/^\d+$/u.test(text)) return undefined;
  const pixels = Number(text);
  return Number.isSafeInteger(pixels) && pixels > 0 ? pixels : undefined;
}

export function readObsidianEmbedDimensions(container: Pick<HTMLElement, "getAttribute">) {
  return {
    width: parsePixelDimension(container.getAttribute("width")) ?? "100%",
    height: parsePixelDimension(container.getAttribute("height")) ?? 400,
  };
}
