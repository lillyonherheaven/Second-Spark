import type { Freshness, Idea } from "../types/domain";
import { latestResolutionMs } from "./visibility";

const dayMs = 86_400_000;
const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function relative(days: number) {
  return days === 0 ? "today" : days === 1 ? "1 day ago" : days + " days ago";
}

export function freshness(idea: Idea, nowMs: number): Freshness {
  const latest = latestResolutionMs(idea);
  let unblocked = "Unblocked: date unknown";
  if (Number.isFinite(latest)) {
    const days = Math.max(0, Math.floor((nowMs - latest) / dayMs));
    const date = new Date(latest);
    unblocked = "Unblocked " + (days < 60 ? relative(days) : months[date.getUTCMonth()] + " " + date.getUTCDate());
  }
  const evaluatedAt = idea.evaluation?.evaluatedAt;
  const checkedMs = Date.parse(evaluatedAt ?? "");
  const age = Number.isFinite(checkedMs) ? Math.max(0, Math.floor((nowMs - checkedMs) / dayMs)) : Infinity;
  const status = age <= 1 ? "fresh" : age <= 7 ? "aging" : "stale";
  const checked = Number.isFinite(age) ? "Checked " + relative(age) : "Not checked";
  return {
    evaluatedAt, unblocked, status, stale: status === "stale",
    checked: checked + (status === "stale" ? ". Run analysis" : ""),
  };
}
