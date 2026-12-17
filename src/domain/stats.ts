export function sum(values: number[]): number {
  return values.reduce((total, v) => total + v, 0);
}

/** Change of `current` against `previous` in percent, one decimal place. */
export function percentChange(current: number, previous: number): number {
  if (previous === 0) return 0;
  return Math.round(((current - previous) / previous) * 1000) / 10;
}

export function percentOf(part: number, whole: number): number {
  return whole === 0 ? 0 : Math.round((part / whole) * 100);
}
