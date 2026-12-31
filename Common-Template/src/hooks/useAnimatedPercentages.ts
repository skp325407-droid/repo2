import { useEffect, useRef, useState } from 'react';
import { FOOD_GROUPS } from '../data/foods';
import { GroupPercentages } from '../utils/portions';

function roundTo100(values: GroupPercentages): GroupPercentages {
  const ids = FOOD_GROUPS.map((g) => g.id);
  const result = {} as GroupPercentages;
  for (const id of ids) result[id] = Math.floor(values[id]);
  let left = 100 - ids.reduce((sum, id) => sum + result[id], 0);
  const byFraction = [...ids].sort(
    (a, b) => values[b] - Math.floor(values[b]) - (values[a] - Math.floor(values[a]))
  );
  let i = 0;
  while (left > 0) {
    result[byFraction[i % byFraction.length]] += 1;
    left -= 1;
    i += 1;
  }
  return result;
}

/** Eases percentage changes with a cubic-bezier-like curve while keeping the total at 100%. */
export function useAnimatedPercentages(target: GroupPercentages, duration = 420) {
  const [display, setDisplay] = useState<GroupPercentages>(target);
  const currentRef = useRef<GroupPercentages>(target);
  const frameRef = useRef<number | null>(null);

  useEffect(() => {
    const from = { ...currentRef.current };
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduced || duration <= 0) {
      currentRef.current = target;
      setDisplay(target);
      return;
    }
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      // cubic-bezier(0.22, 1, 0.36, 1) approximation
      const eased = 1 - Math.pow(1 - t, 3);
      const next = {} as GroupPercentages;
      for (const g of FOOD_GROUPS) {
        next[g.id] = from[g.id] + (target[g.id] - from[g.id]) * eased;
      }
      const rounded = roundTo100(next);
      currentRef.current = rounded;
      setDisplay(rounded);
      if (t < 1) frameRef.current = requestAnimationFrame(tick);
    };
    frameRef.current = requestAnimationFrame(tick);
    return () => {
      if (frameRef.current !== null) cancelAnimationFrame(frameRef.current);
    };
  }, [target, duration]);

  return display;
}
