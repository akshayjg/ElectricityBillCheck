// The meter LED flashes once per 1/imp kWh, so flash timing gives power: W = 3,600,000 × flashes ÷ (imp × seconds).

export type BlinkResult = { status: "needMore" } | { status: "ok"; watts: number };

const MIN_INTERVALS = 4; // one mistimed tap stays a small error
const MIN_SECONDS = 30;
export const ALWAYS_ON_HIGH_W = 150; // above this, something is likely wasting power
const FRIDGE_AVG_W = 55; // midpoint of a typical 30–80 W fridge average, added back after a fridge-off test

export function wattsFromTaps(tapTimesMs: number[], impPerKwh: number): BlinkResult {
  const intervals = tapTimesMs.length - 1;
  const seconds = intervals > 0 ? (tapTimesMs[intervals] - tapTimesMs[0]) / 1000 : 0;
  if (intervals < MIN_INTERVALS || seconds < MIN_SECONDS) return { status: "needMore" };
  return { status: "ok", watts: Math.round((3_600_000 * intervals) / (impPerKwh * seconds)) };
}

/** No flash for this long means the load is under this many watts. */
export const slowLoadCeiling = (impPerKwh: number, secondsWithoutFlash: number): number =>
  3_600_000 / (impPerKwh * secondsWithoutFlash);

export const applianceWatts = (offWatts: number, onWatts: number): number => Math.max(0, onWatts - offWatts);

export function alwaysOnEstimate(measuredWatts: number): { watts: number; high: boolean } {
  const watts = measuredWatts + FRIDGE_AVG_W;
  return { watts, high: watts > ALWAYS_ON_HIGH_W };
}
