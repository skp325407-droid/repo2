import { FOOD_GROUPS, FoodGroupId } from '../data/foods';

export type GroupPercentages = Record<FoodGroupId, number>;
export type LockedGroups = Record<FoodGroupId, boolean>;

export const DEFAULT_PERCENTAGES: GroupPercentages = {
  vegetables: 40,
  grains: 20,
  protein: 20,
  fruits: 10,
  dairy: 10,
};

function distributeRemainder(
  result: GroupPercentages,
  ids: FoodGroupId[],
  exact: Array<{ id: FoodGroupId; base: number }>,
  targetTotal: number
) {
  if (!ids.length) return;
  for (const item of exact) result[item.id] = Math.floor(item.base);
  let left = targetTotal - ids.reduce((sum, id) => sum + result[id], 0);
  const byFraction = [...exact].sort(
    (a, b) => b.base - Math.floor(b.base) - (a.base - Math.floor(a.base))
  );
  let i = 0;
  while (left > 0) {
    result[byFraction[i % byFraction.length].id] += 1;
    left -= 1;
    i += 1;
  }
  while (left < 0) {
    const donor = byFraction[i % byFraction.length].id;
    if (result[donor] > 0) {
      result[donor] -= 1;
      left += 1;
    }
    i += 1;
    if (i > 500) break;
  }
}

/**
 * Sets one group's percentage and proportionally resizes all unlocked groups so
 * the five slices always add up to exactly 100%.
 */
export function rebalancePercentages(
  current: GroupPercentages,
  changedId: FoodGroupId,
  nextValue: number,
  locks?: LockedGroups
): GroupPercentages {
  const ids = FOOD_GROUPS.map((g) => g.id);
  const locked = locks ?? ({} as LockedGroups);
  const others = ids.filter((id) => id !== changedId && !locked[id]);
  if (others.length === 0) return { ...current };

  const lockedTotal = ids
    .filter((id) => id !== changedId && locked[id])
    .reduce((sum, id) => sum + current[id], 0);
  const value = Math.max(0, Math.min(100 - lockedTotal, Math.round(nextValue)));
  const remaining = 100 - value - lockedTotal;
  const otherTotal = others.reduce((sum, id) => sum + current[id], 0);
  const exact = others.map((id) => ({
    id,
    base: otherTotal > 0 ? (current[id] / otherTotal) * remaining : remaining / others.length,
  }));
  const result: GroupPercentages = { ...current, [changedId]: value };
  distributeRemainder(result, others, exact, remaining);
  return result;
}

/** Normalizes an arbitrary set of positive weights into an exact 100% split. */
export function normalizePercentages(weights: GroupPercentages): GroupPercentages {
  const ids = FOOD_GROUPS.map((g) => g.id);
  const total = ids.reduce((sum, id) => sum + weights[id], 0);
  if (total <= 0) return { ...DEFAULT_PERCENTAGES };
  const exact = ids.map((id) => ({ id, base: (weights[id] / total) * 100 }));
  const result = {} as GroupPercentages;
  distributeRemainder(result, ids, exact, 100);
  return result;
}

/** Derives a 100% split from the current serving counts on the plate. */
export function percentagesFromCounts(counts: Record<FoodGroupId, number>): GroupPercentages {
  return normalizePercentages(counts);
}

/** Nudges one group's share while keeping locked groups fixed. */
export function nudgePercentage(
  current: GroupPercentages,
  group: FoodGroupId,
  delta: number,
  locks?: LockedGroups
): GroupPercentages {
  return rebalancePercentages(current, group, current[group] + delta, locks);
}
