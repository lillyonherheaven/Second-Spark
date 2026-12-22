/// <reference types="vite/client" />
import { useEffect, useState } from "react";
import resolvedSvg from "../illustrations/blocker-resolved.svg?no-inline";
import checkingSvg from "../illustrations/checking.svg?no-inline";
import archiveSvg from "../illustrations/empty-archive.svg?no-inline";

const badges = {
  "blocker-resolved": { svg: resolvedSvg, label: "Blocker resolved" },
  checking: { svg: checkingSvg, label: "Checking" },
  "empty-archive": { svg: archiveSvg, label: "Archive is empty" },
} as const;

export interface LottieBadgeProps {
  name: keyof typeof badges;
  label?: string;
  pending?: boolean;
}

// Keep the existing component API. The release uses only local SVGs to meet the motion budget.
export function LottieBadge({ name, label, pending }: LottieBadgeProps) {
  const [slow, setSlow] = useState(false);
  useEffect(() => {
    setSlow(false);
    if (name !== "checking" || !pending) return;
    const timer = window.setTimeout(() => setSlow(true), 8000);
    return () => window.clearTimeout(timer);
  }, [name, pending]);
  return <span>
    <img aria-hidden="true" src={badges[name].svg} width={64} height={64} alt="" />
    <span>{pending && slow ? "still working…" : label ?? badges[name].label}</span>
  </span>;
}
