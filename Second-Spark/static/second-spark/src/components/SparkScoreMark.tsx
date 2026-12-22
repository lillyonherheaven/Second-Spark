import { useRef, useState } from "react";
import type { ScoreBreakdown } from "../../../../src/types/domain";
import { ScoreScale } from "./IdeaFolio";
import { ScoreDrawer } from "./ScoreDrawer";

export function SparkScoreMark({ value, breakdown, version }: {
  value?: number; breakdown?: ScoreBreakdown | null; version?: string;
}) {
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  return <>
    <button type="button" ref={trigger} className="score-mark" aria-haspopup="dialog"
      aria-expanded={open} onClick={() => setOpen(true)}>
      {value !== undefined && <ScoreScale value={value} />}
      <span>{value === undefined ? "Spark score" : "View breakdown"} →</span>
    </button>
    <ScoreDrawer open={open} onClose={() => setOpen(false)} trigger={trigger}
      breakdown={breakdown} version={version} />
  </>;
}
