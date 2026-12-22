/// <reference types="vite/client" />
import { expect, it } from "vitest";
import dna from "../design/second-spark.dna.json";

const files = import.meta.glob<string>("../static/second-spark/src/motion/badges/*.json", {
  query: "?raw", eager: true, import: "default",
});
const palette = new Set(Object.values(dna.design_system.color));
const limits: Record<string, number> = { "blocker-resolved": 600, checking: 8000, "empty-archive": 900 };

function record(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === "object" && !Array.isArray(value);
}

function checkRgb(value: unknown) {
  if (!Array.isArray(value) || (value.length !== 3 && value.length !== 4)) throw new Error("Invalid RGB array");
  const hex = value.slice(0, 3).map((channel: unknown) => {
    if (typeof channel !== "number" || !(channel >= 0 && channel <= 1)) throw new Error("Invalid channel");
    return Math.round(channel * 255).toString(16).padStart(2, "0");
  }).join("");
  expect(palette.has("#" + hex.toUpperCase()), "Off-palette color #" + hex).toBe(true);
}

function inspect(node: unknown): number {
  if (Array.isArray(node)) return node.reduce<number>((n, child) => n + inspect(child), 0);
  if (!record(node)) return 0;
  expect(typeof node.x).not.toBe("string"); // expression source
  expect(["gf", "gs"]).not.toContain(node.ty); // no gradients with unchecked stops
  let checked = 0;
  if (node.ty === "fl" || node.ty === "st" || record(node.c)) {
    if (!record(node.c)) throw new Error("Missing paint");
    if (node.c.a === 1) {
      if (!Array.isArray(node.c.k) || !node.c.k.length) throw new Error("Missing color keyframes");
      for (const frame of node.c.k) {
        checkRgb(frame.s);
        if (frame.e) checkRgb(frame.e);
      }
    } else checkRgb(node.c.k);
    checked++;
  }
  return checked + Object.values(node).reduce<number>((n, child) => n + inspect(child), 0);
}

it("retains the three local badge designs for palette and size validation", () => {
  expect(Object.keys(files).map(path => path.split("/").pop()).sort())
    .toEqual(Object.keys(limits).map(name => name + ".json").sort());
});

for (const [path, source] of Object.entries(files)) {
  const name = path.split("/").pop()!.replace(/\.json$/, "");
  it(name + " uses DNA colors and fits the shape, time and byte limits", () => {
    expect(new TextEncoder().encode(source).length).toBeLessThanOrEqual(8192);
    const data = JSON.parse(source);
    expect(data.assets).toEqual([]);
    for (const layer of data.layers) expect(layer.ty).toBe(4);
    expect(data.w).toBeLessThanOrEqual(64);
    expect(data.h).toBeLessThanOrEqual(64);
    const ms = (data.op - data.ip) * 1000 / data.fr;
    expect(ms).toBeGreaterThan(0);
    expect(ms).toBeLessThanOrEqual(limits[name]);
    expect(inspect(data)).toBeGreaterThan(0);
  });
}
