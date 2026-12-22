import { useGSAP } from "@gsap/react";
import { useRef, type RefObject } from "react";
import { MOTION_ENABLED, sequence } from "./config";

type Stamp = (scope: RefObject<HTMLElement | null>, confirmedIssueKey?: string) => void;

// Supply a key only after a successful confirmed create, never from an existing list record.
const useAnimatedStamp: Stamp = (scope, confirmedIssueKey) => {
  const played = useRef(new Set<string>());
  useGSAP(() => {
    const stamp = scope.current;
    if (!stamp || !confirmedIssueKey || played.current.has(confirmedIssueKey)) return;
    return sequence(1, timeline => {
      timeline.fromTo(stamp, { scale: 1.06, opacity: 0 }, {
        scale: 1, opacity: 1, duration: 0.18, clearProps: "transform,opacity",
      }, 0);
    }, () => { played.current.add(confirmedIssueKey); });
  }, { scope, dependencies: [confirmedIssueKey], revertOnUpdate: true });
};

export const useStamp: Stamp = MOTION_ENABLED ? useAnimatedStamp : () => {};
