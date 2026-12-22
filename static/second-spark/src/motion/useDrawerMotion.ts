import { useGSAP } from "@gsap/react";
import { useState, type RefObject } from "react";
import { MOTION_ENABLED, sequence } from "./config";
import { seconds } from "./tokens";

type DrawerMotion = (scope: RefObject<HTMLElement | null>, open: boolean) => boolean;

// Keep this hook in the parent. Render the wrapper while the returned value is true.
const useAnimatedDrawer: DrawerMotion = (scope, open) => {
  const [retained, setRetained] = useState(open);
  useGSAP(() => {
    const root = scope.current;
    const drawer = root?.querySelector<HTMLElement>("[data-score-drawer]");
    if (!root || !drawer) {
      setRetained(false);
      return;
    }
    if (open) setRetained(true);
    const scrim = root.querySelector("[data-scrim]");
    const bars = open ? Array.from(root.querySelectorAll("[data-score-bar]")).slice(0, 7) : [];
    const finish = () => { if (!open) setRetained(false); };
    const revert = sequence(1 + Number(!!scrim) + bars.length, timeline => {
      timeline.set(drawer, { willChange: "transform, opacity" }, 0);
      const off = { x: 24, opacity: 0 };
      const on = { x: 0, opacity: 1 };
      timeline.fromTo(drawer, open ? off : on, {
        ...(open ? on : off), duration: open ? seconds("short") : 0.16,
        clearProps: "transform,opacity,willChange",
      }, 0);
      if (scrim) timeline.fromTo(scrim, { opacity: open ? 0 : 1 }, {
        opacity: open ? 1 : 0, duration: 0.16, clearProps: "opacity",
      }, 0);
      if (bars.length) {
        timeline.set(bars, { transformOrigin: "left center" }, 0);
        timeline.fromTo(bars, { scaleX: 0 }, {
          scaleX: 1, duration: 0.22, stagger: seconds("stagger"), clearProps: "transform,transformOrigin",
        }, 0);
      }
    }, finish);
    return revert;
  }, { scope, dependencies: [open], revertOnUpdate: true });
  return open || retained;
};

export const useDrawerMotion: DrawerMotion = MOTION_ENABLED ? useAnimatedDrawer : (_, open) => open;
