import type { Signal } from "../types/domain";

type TimedWeight = Pick<Signal, "observedAt" | "weight">;
const dayMs = 86_400_000;

export function decayedWeight(signal: TimedWeight, nowMs: number): number {
  const ageDays = (nowMs - Date.parse(signal.observedAt)) / dayMs;
  if (!Number.isFinite(ageDays) || ageDays < 0) return 0;
  return signal.weight * 2 ** (-ageDays / 45);
}

export function momentum(signals: readonly TimedWeight[], nowMs: number): number {
  const strongest = signals.map(signal => decayedWeight(signal, nowMs))
    .sort((a, b) => b - a).slice(0, 5);
  return Math.min(0.95, 1 - strongest.reduce((product, term) => product * (1 - term), 1));
}
