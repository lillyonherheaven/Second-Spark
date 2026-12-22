import { gsap } from "gsap";
import { motion } from "./tokens";

export const MOTION_ENABLED = true;
export const allowed = "(prefers-reduced-motion: no-preference)";

// Evaluate the DNA's cubic-bezier with GSAP core, without an easing plugin.
const [x1, y1, x2, y2] = motion.ease.slice(13, -1).split(",").map(Number);
function curve(t: number, a: number, b: number) {
  return 3 * (1 - t) * t * ((1 - t) * a + t * b) + t ** 3;
}
function ease(x: number) {
  if (x === 0 || x === 1) return x;
  let lo = 0, hi = 1;
  for (let i = 0; i < 14; i++) {
    const t = (lo + hi) / 2;
    if (curve(t, x1, x2) < x) lo = t;
    else hi = t;
  }
  return curve((lo + hi) / 2, y1, y2);
}

// Reserve across independently mounted scopes. Excess targets stay at their final DOM styles.
let active = 0;
export function reserve(count: number) {
  if (active + count > 30) return;
  active += count;
  return () => {
    active -= count;
    count = 0;
  };
}

export function sequence(count: number, draw: (timeline: gsap.core.Timeline) => void, done?: () => void) {
  if (!MOTION_ENABLED || !count || !window.matchMedia(allowed).matches) {
    done?.();
    return;
  }
  const release = reserve(count);
  if (!release) {
    done?.();
    return;
  }
  const media = gsap.matchMedia();
  const preference = window.matchMedia(allowed);
  let completed = false;
  const finish = () => {
    if (completed) return;
    completed = true;
    done?.();
  };
  // A preference change can interrupt the exit tween before its onComplete fires.
  const onChange = () => {
    if (!preference.matches) {
      media.revert();
      finish();
    }
  };
  preference.addEventListener("change", onChange);
  media.add(allowed, () => {
    const timeline = gsap.timeline({
      defaults: { ease },
      onComplete: () => { release(); finish(); },
    });
    draw(timeline);
    return release;
  });
  return () => {
    preference.removeEventListener("change", onChange);
    media.revert();
  };
}
