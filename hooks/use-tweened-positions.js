"use client";

import { useEffect, useRef, useState } from "react";

const easeOutCubic = (t) => 1 - (1 - t) ** 3;

/**
 * Smoothly interpolates a `{ [id]: { x, y } }` map toward `target` over `durationMs`, so nodes AND
 * the edges drawn between them move together (CSS transitions cannot animate line endpoints).
 * Pass a memoised `target`. With `durationMs <= 0` (reduced motion) it returns `target` directly.
 * Presentation only: the logical positions always come from `target`.
 */
export function useTweenedPositions(target, durationMs) {
  const [tweened, setTweened] = useState(target);
  const latest = useRef(target);

  useEffect(() => {
    if (durationMs <= 0) {
      latest.current = target;
      return undefined;
    }
    const from = latest.current;
    const start = performance.now();
    let frame = 0;
    const tick = (now) => {
      const t = Math.min(1, (now - start) / durationMs);
      const eased = easeOutCubic(t);
      const next = {};
      for (const [id, to] of Object.entries(target)) {
        const origin = from[id] ?? to;
        next[id] = { x: origin.x + (to.x - origin.x) * eased, y: origin.y + (to.y - origin.y) * eased };
      }
      latest.current = next;
      setTweened(next);
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [target, durationMs]);

  return durationMs <= 0 ? target : tweened;
}
