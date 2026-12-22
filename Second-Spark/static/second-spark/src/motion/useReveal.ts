import { useGSAP } from "@gsap/react";
import { useRef, type RefObject } from "react";
import { MOTION_ENABLED, sequence } from "./config";
import { seconds } from "./tokens";

type Scope = RefObject<HTMLElement | null>;
type Reveal = (scope: Scope, kind: "archive" | "then-now", key: string, ready?: boolean) => void;
const stagger = seconds("stagger");

// Pass the active tab or idea ID as key, and ready=false while the rows are loading.
const useAnimatedReveal: Reveal = (scope, kind, key, ready = true) => {
  const seen = useRef(new Set<string>());
  useGSAP(() => {
    const root = scope.current;
    const id = kind + ":" + key;
    if (!root || !ready || seen.current.has(id)) return;
    const select = (selector: string) => Array.from(root.querySelectorAll(selector)).slice(0, 8);
    const finish = () => { seen.current.add(id); };
    if (kind === "archive") {
      const cards = select("[data-archive-card]");
      if (!cards.length) return;
      return sequence(cards.length, timeline => {
        cards.forEach((card, i) => {
          // Share the last slot to keep eight 200 ms reveals within 400 ms.
          timeline.fromTo(card, { opacity: 0, y: 8 }, {
            opacity: 1, y: 0, duration: seconds("short"), clearProps: "opacity,transform",
          }, Math.min(i, 6) * stagger);
        });
      }, finish);
    }

    const left = root.querySelector("[data-then]");
    const rows = select("[data-now-row]");
    const done = select("[data-done-chip]");
    const previous = select("[data-previous-chip]");
    const lines = Array.from(root.querySelectorAll<SVGGeometryElement>("[data-link-line]")).slice(0, 8);
    const count = Number(!!left) + rows.length + done.length + previous.length + lines.length;
    if (!count) return;
    return sequence(Math.min(count, 30), timeline => {
      if (left) timeline.from(left, { opacity: 0, duration: 0.16, clearProps: "opacity" }, 0);
      if (rows.length) timeline.from(rows, { opacity: 0, duration: 0.18, stagger, clearProps: "opacity" }, 0);
      // The optional outgoing chip is decorative and has opacity: 0 at rest.
      if (previous.length) timeline.from(previous, {
        opacity: 1, duration: seconds("micro"), stagger, clearProps: "opacity",
      }, 0.06);
      if (done.length) timeline.from(done, {
        opacity: 0, duration: seconds("micro"), stagger, clearProps: "opacity",
      }, 0.06);
      const room = 30 - Number(!!left) - rows.length - done.length - previous.length;
      lines.slice(0, room).forEach((line, i) => {
        const length = line.getTotalLength();
        if (!length) return;
        timeline.set(line, { strokeDasharray: length }, 0);
        timeline.fromTo(line, { strokeDashoffset: length }, {
          strokeDashoffset: 0, duration: 0.18, clearProps: "strokeDasharray,strokeDashoffset",
        }, i * stagger);
      });
    }, finish);
  }, { scope, dependencies: [kind, key, ready], revertOnUpdate: true });
};

export const useReveal: Reveal = MOTION_ENABLED ? useAnimatedReveal : () => {};
