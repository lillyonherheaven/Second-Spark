import { expect, it } from "vitest";
import dna from "../design/second-spark.dna.json";
import { color, motion, seconds } from "../static/second-spark/src/motion/tokens";

// Read bytes directly because Vitest replaces stylesheet imports with empty modules.
const fsModule = "node:fs";
const fs: {
  readFileSync(path: URL, encoding: "utf8"): string;
  readdirSync(path: URL, options: { withFileTypes: true }): {
    name: string; isDirectory(): boolean; isFile(): boolean;
  }[];
} = await import(fsModule);
const src = new URL("../static/second-spark/src/", import.meta.url);
const cssPath = new URL("styles/tokens.css", src);
const tsPath = new URL("motion/tokens.ts", src);
const generator = "../scripts/build-tokens.mjs";
const { generateTokens }: { generateTokens: (source: unknown) => { css: string; ts: string } } = await import(generator);

it("reproduces both checked-in files in memory and preserves the SVG colors and motion units", () => {
  const { css, ts } = generateTokens(dna);
  expect(fs.readFileSync(cssPath, "utf8")).toBe(css);
  expect(fs.readFileSync(tsPath, "utf8")).toBe(ts);
  for (const [name, value] of Object.entries(dna.design_system.color)) {
    const channels = value.slice(1).match(/../g)?.map(pair => parseInt(pair, 16));
    expect(color[name as keyof typeof color]).toBe(value.startsWith("#") ? "rgb(" + channels?.join(", ") + ")" : value);
  }
  expect(motion).toEqual(dna.design_system.motion);
  expect(seconds("micro")).toBe(motion.micro / 1000);
});

it("rejects missing tokens, broken references and decorative text colors", () => {
  const source = structuredClone(dna);
  Reflect.deleteProperty(source.design_system.motion, "short");
  expect(() => generateTokens(source)).toThrow("motion.short");
  const broken = structuredClone(dna);
  broken.components.blockerState.resolved.background = "missingColor";
  expect(() => generateTokens(broken)).toThrow("missingColor");
  const faint = structuredClone(dna);
  faint.components.freshness.fresh = "inkFaint";
  expect(() => generateTokens(faint)).toThrow("inkFaint");
});

function luminance(hex: string) {
  if (!/^#[0-9a-f]{6}$/i.test(hex)) throw new Error("Expected an opaque sRGB color");
  const [r, g, b] = [1, 3, 5].map(offset => {
    const c = parseInt(hex.slice(offset, offset + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: string, b: string) {
  const x = luminance(a);
  const y = luminance(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}

it("keeps all text and component pairs at WCAG contrast of at least 4.5 to 1 without rounding", () => {
  const palette: Record<string, string> = dna.design_system.color;
  const { blockerState, provenance, freshness, stamp } = dna.components;
  function check(fg: string, bg: string) {
    expect(dna.style.decorationOnly).not.toContain(fg);
    expect(contrast(palette[fg], palette[bg]), fg + " on " + bg).toBeGreaterThanOrEqual(4.5);
  }
  for (const [fg, bg] of [
    ["ink", "paper"], ["inkSoft", "paper"], ["inkMuted", "paper"], ["inkMuted", "paperDeep"],
    ["sageInk", "sageSoft"], ["terracottaInk", "terracottaSoft"], ["amberInk", "amberSoft"], ["slateInk", "slateSoft"],
  ]) check(fg, bg);
  for (const item of [...Object.values(blockerState), ...Object.values(provenance)]) {
    check(item.text, "background" in item ? item.background : dna.style.background);
  }
  for (const fg of [dna.style.text, dna.style.secondaryText, dna.style.mutedText,
    ...Object.values(freshness), ...Object.values(stamp)]) {
    for (const bg of ["paper", "paperLight", "paperDeep", "surfaceRaised"]) check(fg, bg);
  }
});

function* files(directory: URL): Generator<URL> {
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const name = encodeURIComponent(entry.name);
    if (entry.isDirectory()) yield* files(new URL(name + "/", directory));
    else if (entry.isFile()) yield new URL(name, directory);
  }
}

it("keeps all UI hex color literals in styles/tokens.css", () => {
  const violations: string[] = [];
  for (const path of files(src)) {
    if (path.href === cssPath.href) continue;
    fs.readFileSync(path, "utf8").split("\n").forEach((line, i) => {
      if (/#(?:[a-f\d]{3,4}|[a-f\d]{6}|[a-f\d]{8})\b/i.test(line)) {
        violations.push(path.href.slice(src.href.length) + ":" + (i + 1));
      }
    });
  }
  expect(violations).toEqual([]);
});
