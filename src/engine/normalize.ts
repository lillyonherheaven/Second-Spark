const entities: Record<string, string> = {
  amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ",
};

export function plainText(input: string): string {
  return input.normalize("NFKC")
    .replace(/<!--[\s\S]*?-->|<!\[CDATA\[([\s\S]*?)\]\]>|<\/?[a-z][\w:.-]*(?:\s(?:"[^"]*"|'[^']*'|[^'"><])*)?\/?>|<\?[^>]*\?>|<!DOCTYPE[^>]*>/gi,
      (_, content?: string) => content ?? " ")
    .replace(/&(amp|lt|gt|quot|apos|nbsp|#\d+|#x[\da-f]+);/gi, (full, name: string) => {
      if (!name.startsWith("#")) return entities[name.toLowerCase()];
      const code = Number(name.slice(1).replace(/^x/i, "0x"));
      return code <= 0x10ffff ? String.fromCodePoint(code) : full;
    })
    .replace(/\s+/gu, " ").trim();
}

export function normalize(input: string): string {
  return plainText(input).toLowerCase();
}

export function normalizeStorageText(raw: string) {
  return { text: normalize(raw), raw };
}
