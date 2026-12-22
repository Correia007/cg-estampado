/** One complete, reversible revolution over the hero's scroll range. */
export function mugAngle(progress: number, entrance = 1): number {
  const p = Math.min(1, Math.max(0, progress));
  return -p * Math.PI * 2 - 0.32 - (1 - entrance) * 1.1;
}