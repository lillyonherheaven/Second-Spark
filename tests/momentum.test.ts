import { expect, it } from "vitest";
import { momentum } from "../src/engine/momentum";

const now = Date.parse("2026-04-01T00:00:00Z");
const signal = (weight: number, days: number) =>
  ({ weight, observedAt: new Date(now - days * 86400000).toISOString() });

it("halves a signal at 45 days and combines independent terms", () => {
  expect(momentum([], now)).toBe(0);
  expect(momentum([signal(0.8, 45)], now)).toBeCloseTo(0.4);
  expect(momentum([signal(0.8, 45), signal(0.5, 0)], now)).toBeCloseTo(0.7);
  expect(momentum([signal(0.8, 0), signal(0.85, 0)], now)).toBe(0.95);
});

it("selects the strongest five after decay without altering the input", () => {
  const signals = Object.freeze([signal(0.85, 450), ...Array(5).fill(signal(0.1, 0))]);
  expect(momentum(signals, now)).toBeCloseTo(1 - 0.9 ** 5, 8);
});
