import { useLayoutEffect, useRef, type RefObject } from "react";
import type { ScoreBreakdown } from "../../../../src/types/domain";
import { useDrawerMotion } from "../motion/useDrawerMotion";

interface Props {
  open: boolean;
  trigger: RefObject<HTMLButtonElement | null>;
  onClose: () => void;
  breakdown?: ScoreBreakdown | null;
  version?: string;
}

export function ScoreDrawer({ open, trigger, onClose, breakdown, version }: Props) {
  const scope = useRef<HTMLDialogElement>(null);
  const close = useRef<HTMLButtonElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const mounted = useDrawerMotion(scope, open);
  useLayoutEffect(() => {
    const dialog = scope.current;
    if (!mounted || !dialog) return;
    const opener = trigger.current;
    dialog.showModal();
    close.current?.focus();
    return () => {
      dialog.close();
      opener?.focus({ preventScroll: true });
    };
  }, [mounted, trigger]);

  if (!mounted) return null;
  return (
    <dialog className="score-dialog" ref={scope} aria-labelledby="score-title"
      onCancel={event => { event.preventDefault(); onClose(); }}
      onKeyDown={event => {
        if (event.key === "Escape") { event.preventDefault(); onClose(); }
        if (event.key === "Tab") {
          // The scroll region is keyboard reachable even when the scrollbar is hidden.
          event.preventDefault();
          (document.activeElement === close.current ? body : close).current?.focus();
        }
      }}>
      <div data-scrim aria-hidden="true" onClick={onClose} />
      <section data-score-drawer>
        <header><h2 id="score-title">Spark score</h2>
          <button className="text-button" ref={close} onClick={onClose}>Close ×</button>
        </header>
        <div ref={body} tabIndex={0} className="score-body" role="region" aria-label="Score breakdown">
          {!breakdown ? <p>Run analysis to see the score.</p> : <>
            <p className="score-total">{breakdown.totalUnrounded.toFixed(2)} <span>rounds to {breakdown.value}</span></p>
            {breakdown.rows.map(row => <section key={row.name} className="score-row">
              <div><strong>{row.label}</strong><b>{row.points.toFixed(2)} / {row.weight * 100}</b></div>
              <svg width="100%" height="4" aria-hidden="true">
                <rect data-score-bar width={row.value * 100 + "%"} height="4" />
              </svg>
              <p>{row.explanation}</p>
              <small>Headroom {row.headroom.toFixed(2)}</small>
            </section>)}
            <h3>Reopening gates</h3>
            {(["G1", "G2", "G3", "G4", "G5"] as const).map(key =>
              <p key={key} className="gate"><strong data-pass={breakdown.gates[key]}>
                {key} · {breakdown.gates[key] ? "Pass" : "Fail"}</strong>
                {breakdown.gateSentences[key]}</p>)}
            <footer>
              <strong>Formula {version}</strong>
              <p>{breakdown.rows.map(row => row.name + " × " + row.weight * 100).join(" + ")}</p>
              <p>No AI model is used.</p>
            </footer>
          </>}
        </div>
      </section>
    </dialog>
  );
}
