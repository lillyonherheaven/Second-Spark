import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const script = fileURLToPath(import.meta.url);
const root = resolve(dirname(script), "..");
const banner = "Generated from design/second-spark.dna.json by npm run tokens. Do not edit.";
const kebab = key => key.replace(/([a-z])([A-Z])/g, "$1-$2").replaceAll(" ", "-").toLowerCase();

function required(object, path, names) {
  for (const key of names) {
    const value = object?.[key];
    if (!Object.hasOwn(object ?? {}, key) || value == null || (typeof value === "string" && !value.trim())) {
      throw new Error("Missing token " + path + key);
    }
  }
}

function validate(dna) {
  required(dna, "", ["meta", "design_system", "style", "effects", "components"]);
  required(dna.meta, "meta.", ["name", "version"]);
  const { design_system: ds, components, style } = dna;
  const groups = {
    color: ["paper", "paperLight", "paperDeep", "surfaceRaised", "ink", "inkSoft", "inkMuted", "inkFaint",
      "line", "lineStrong", "terracotta", "terracottaSoft", "terracottaInk", "sage", "sageSoft", "sageInk",
      "amber", "amberSoft", "amberInk", "slate", "slateSoft", "slateInk", "scrim"],
    typography: ["heading", "body", "bodySize", "bodyLineHeight", "metaSize", "metaTransform", "metaTracking"],
    spacing: [0, 1, 2, 3, 4, 5, 6],
    radius: ["sm", "md", "lg"],
    elevation: ["e0", "e1", "e2", "e3"],
    layout: ["content", "sidebar", "drawer", "modal", "settings"],
    motion: ["micro", "short", "max", "stagger", "ease"],
  };
  for (const [group, keys] of Object.entries(groups)) required(ds[group], "design_system." + group + ".", keys);
  for (const [key, value] of Object.entries(ds.color)) {
    if (key !== "scrim" && !/^#[\da-f]{6}$/i.test(value)) throw new Error("Invalid color " + key);
  }
  required(style, "style.", ["background", "text", "secondaryText", "mutedText", "decorationOnly"]);
  required(dna.effects, "effects.", ["overlay"]);
  if (!style.decorationOnly.includes("inkFaint")) throw new Error("inkFaint is decoration only");
  function checkColor(name, text = false) {
    if (!Object.hasOwn(ds.color, name)) throw new Error("Missing color token " + name);
    if (text && style.decorationOnly.includes(name)) throw new Error(name + " cannot be used for text");
  }
  checkColor(style.background);
  checkColor(dna.effects.overlay);
  for (const name of [style.text, style.secondaryText, style.mutedText]) checkColor(name, true);

  required(components.blockerState, "components.blockerState.", ["resolved", "unresolved", "unknown"]);
  required(components.provenance, "components.provenance.", ["observed", "reconstructed", "inferred", "unknown"]);
  required(components.freshness, "components.freshness.", ["fresh", "aging", "stale"]);
  required(components.stamp, "components.stamp.",
    ["WORTH REOPENING", "NEW EVIDENCE", "NEEDS A HUMAN REVIEW", "ALREADY REVIVED"]);
  for (const group of ["blockerState", "provenance"]) {
    for (const [key, item] of Object.entries(components[group])) {
      const outlined = group === "provenance" && key !== "unknown";
      required(item, "components." + group + "." + key + ".", ["text", "label", outlined ? "border" : "background"]);
      checkColor(item.text, true);
      if (item.background) checkColor(item.background);
    }
  }
  for (const name of [...Object.values(components.freshness), ...Object.values(components.stamp)]) checkColor(name, true);
}

function stylesheet({ design_system: ds, style, effects, components }) {
  const lines = ["/* " + banner + " */", ":root {"];
  const variable = (name, value) => lines.push("  --" + name + ": " + value + ";");
  const color = name => "var(--color-" + kebab(name) + ")";
  for (const [key, value] of Object.entries(ds.color)) variable("color-" + kebab(key), value);
  for (const [key, value] of Object.entries(ds.typography)) variable("font-" + kebab(key), value);
  ds.spacing.forEach((value, index) => variable("space-" + (index + 1), value + "px"));
  for (const group of ["radius", "elevation", "layout", "motion"]) {
    for (const [key, value] of Object.entries(ds[group])) {
      const unit = group === "motion" ? "ms" : "px";
      variable(group + "-" + key, typeof value === "number" ? value + unit : value);
    }
  }
  for (const [key, value] of Object.entries(style)) {
    if (key !== "decorationOnly") variable(kebab(key), color(value));
  }
  variable("overlay", color(effects.overlay));
  lines.push("}");
  for (const [prefix, group] of [["state", components.blockerState], ["prov", components.provenance]]) {
    for (const [key, item] of Object.entries(group)) {
      lines.push("", "." + prefix + "-" + key + " {", "  color: " + color(item.text) + ";");
      if (item.background) lines.push("  background-color: " + color(item.background) + ";");
      if (item.border) lines.push("  border: " + item.border + " currentColor;");
      lines.push("}");
    }
  }
  for (const group of ["freshness", "stamp"]) {
    lines.push("");
    for (const [key, value] of Object.entries(components[group])) {
      lines.push("." + group + "-" + kebab(key) + " { color: " + color(value) + "; }");
    }
  }
  return lines.join("\n") + "\n";
}

function typescript({ design_system: ds, style, effects, components }) {
  // RGB is lossless for these sRGB colors and works in SVG attributes and GSAP without a DOM lookup.
  const color = Object.fromEntries(Object.entries(ds.color).map(([name, value]) => {
    if (!value.startsWith("#")) return [name, value];
    const channels = value.slice(1).match(/../g).map(pair => parseInt(pair, 16));
    return [name, "rgb(" + channels.join(", ") + ")"];
  }));
  const data = { ...ds, color, style, effects, components };
  return [
    "// " + banner,
    "export const tokens = " + JSON.stringify(data, null, 2) + " as const;",
    "export const { color, typography, spacing, radius, elevation, layout, motion, style, effects, components } = tokens;",
    "",
    "// DNA durations are milliseconds. GSAP uses seconds.",
    'export const seconds = (key: Exclude<keyof typeof motion, "ease">) => motion[key] / 1000;',
    "",
  ].join("\n");
}

export function generateTokens(dna) {
  validate(dna);
  return { css: stylesheet(dna), ts: typescript(dna) };
}

if (process.argv[1] && resolve(process.argv[1]) === script) {
  const dna = JSON.parse(readFileSync(resolve(root, "design/second-spark.dna.json"), "utf8"));
  const { css, ts } = generateTokens(dna);
  for (const [name, content] of [["styles/tokens.css", css], ["motion/tokens.ts", ts]]) {
    const path = resolve(root, "static/second-spark/src", name);
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, content, "utf8");
  }
}
