import { addDays, daysBetween } from "./dates";

export type Reading = { date: string; kwh: number };
export type Cycle = { startDate: string; startReading: number; expectedEndDate: string; readings: Reading[] };
export type Projection = {
  unitsSoFar: number;
  daysElapsed: number;
  daysLeft: number;
  perDay: number;
  projected: number;
  status: "ok" | "readerDue";
};
export type Line = { target: number; budgetPerDay: number; savePerDay: number };
export type Jump = { from: number; to: number; sinceDate: string };

const round1 = (x: number) => Math.round(x * 10) / 10;

/** Where this cycle is heading. Method: "half your average so far, half your last week". */
export function project(c: Cycle): Projection | null {
  const last = c.readings.at(-1);
  if (!last) return null;
  const daysElapsed = daysBetween(c.startDate, last.date);
  if (daysElapsed < 1) return null;

  const unitsSoFar = round1(last.kwh - c.startReading);
  const rawLeft = daysBetween(last.date, c.expectedEndDate);
  const daysLeft = Math.max(0, rawLeft);
  const overall = unitsSoFar / daysElapsed;

  let perDay = overall;
  if (c.readings.length >= 3) {
    const weekAgo = addDays(last.date, -7);
    const ref = c.readings.slice(0, -1).find((r) => r.date >= weekAgo) ?? c.readings.at(-2)!;
    const days = daysBetween(ref.date, last.date);
    perDay = 0.5 * overall + 0.5 * (days > 0 ? (last.kwh - ref.kwh) / days : overall);
  }

  return {
    unitsSoFar,
    daysElapsed,
    daysLeft,
    perDay: round1(perDay),
    projected: Math.round(unitsSoFar + perDay * daysLeft),
    status: rawLeft <= 0 ? "readerDue" : "ok",
  };
}

/** The lowest line still ahead that the projection crosses, and what it takes to stay under it. */
export function lineFor(p: Projection, lines: number[]): Line | null {
  if (p.daysLeft <= 0) return null;
  const target = lines.filter((c) => p.unitsSoFar < c && c < p.projected).sort((a, b) => a - b)[0];
  if (target === undefined) return null;
  return {
    target,
    budgetPerDay: round1((target - p.unitsSoFar) / p.daysLeft),
    savePerDay: round1((p.projected - target) / p.daysLeft),
  };
}

/** Flags a sudden rise: the latest interval's daily use vs. everything before it this cycle. */
export function detectJump(c: Cycle): Jump | null {
  const pts: Reading[] = [{ date: c.startDate, kwh: c.startReading }, ...c.readings];
  if (pts.length < 3) return null;
  const [a, b] = pts.slice(-2);
  const lastDays = daysBetween(a.date, b.date);
  const earlierDays = daysBetween(pts[0].date, a.date);
  if (lastDays < 1 || earlierDays < 1) return null;
  const to = (b.kwh - a.kwh) / lastDays;
  const from = (a.kwh - pts[0].kwh) / earlierDays;
  return to >= 1.5 * from && to - from >= 2 ? { from: round1(from), to: round1(to), sinceDate: a.date } : null;
}

/** Hours a day an appliance of `watts` must run less to save `savePerDay` units. */
export const hoursLess = (savePerDay: number, watts: number): number => savePerDay / (watts / 1000);
