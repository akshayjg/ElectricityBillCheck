import { LT1_DOMESTIC, type Tariff } from "../tariff/lt1-domestic";
import type { BillMonths } from "./generic";

export type Phase = "1" | "3";

export type BillInput = {
  billDate: string; // ISO date; picks the tariff
  months: BillMonths; // monthly, two-month (KSEB) or three-month bill
  units: number;
  phase: Phase;
  connectedLoadW: number;
  bpl?: boolean;
  cancerOrDisability?: boolean;
  tod?: { day: number; peak: number; offPeak: number }; // units per time zone, for time-of-day bills
};

export type BillResult = {
  tariffFrom: string;
  provisional: boolean; // true when the date is past the last known tariff and the latest rates were used
  mode: "free" | "concession" | "telescopic" | "flat";
  telescopicLimit: number; // units for this bill (250 × months)
  flatRate?: number; // ₹/unit applied to every unit when mode is "flat"
  energy: number;
  fixed: number;
  duty: number;
  total: number; // energy + fixed + duty; meter rent, fuel surcharge and subsidy come from the bill itself
};

// Money is handled in whole paise so sums never drift.
const paise = (rupees: number) => Math.round(rupees * 100);
const rupees = (p: number) => p / 100;

export function tariffFor(date: string): Tariff {
  const t = LT1_DOMESTIC.find((t) => t.effectiveFrom <= date && date <= t.effectiveTo);
  if (!t) throw new Error(`No tariff known for ${date}`);
  return t;
}

/** Like tariffFor, but past the last known tariff it returns the latest one, marked provisional. */
export function tariffForEstimate(date: string): { tariff: Tariff; provisional: boolean } {
  const latest = LT1_DOMESTIC.reduce((a, b) => (a.effectiveTo > b.effectiveTo ? a : b));
  if (date > latest.effectiveTo) return { tariff: latest, provisional: true };
  return { tariff: tariffFor(date), provisional: false };
}

/** Rate (₹/unit) that applies to every unit once a bill is above the telescopic limit. */
function flatRate(t: Tariff, units: number, months: number): number {
  return t.nonTelescopic.find(([upTo]) => upTo === null || units <= upTo * months)![1];
}

function energyPaise(t: Tariff, units: number, months: number, tod?: BillInput["tod"]): number {
  if (units <= t.telescopicLimit * months) {
    let left = units, prev = 0, sum = 0;
    for (const [upTo, rate] of t.telescopic) {
      const take = Math.min(left, upTo * months - prev);
      sum += take * paise(rate);
      left -= take;
      prev = upTo * months;
    }
    return sum;
  }
  const r = paise(flatRate(t, units, months));
  if (!tod) return r * units;
  // shortcut: ToD weighting follows circular Table-5; not yet checked against a real ToD bill.
  const { day, peak, offPeak } = t.todPct;
  return Math.round((r * (tod.day * day + tod.peak * peak + tod.offPeak * offPeak)) / 100);
}

export function energyCharge(t: Tariff, units: number, months: number): number {
  return rupees(energyPaise(t, units, months));
}

export function fixedCharge(t: Tariff, units: number, months: number, phase: Phase): number {
  const [, one, three] = t.fixed.find(([upTo]) => upTo === null || units <= upTo * months)!;
  return (phase === "1" ? one : three) * months;
}

export function computeBill(b: BillInput): BillResult {
  if (!Number.isInteger(b.units) || b.units < 0) throw new Error("units must be a whole number ≥ 0");
  const { tariff: t, provisional } = tariffForEstimate(b.billDate);
  const telescopicLimit = t.telescopicLimit * b.months;
  const base = { tariffFrom: t.effectiveFrom, provisional, telescopicLimit };
  const done = (mode: BillResult["mode"], e: number, f: number, extra: Partial<BillResult> = {}): BillResult => {
    const d = Math.round((e * t.dutyPct) / 100);
    return { ...base, ...extra, mode, energy: rupees(e), fixed: f, duty: rupees(d), total: rupees(e + paise(f) + d) };
  };

  if (b.bpl && b.cancerOrDisability && b.connectedLoadW <= 2000) {
    // shortcut: circular p.3 says excess over 100 units/month is "normal tariff" without saying how; add once a real bill shows it.
    throw new Error("Cancer/disability concession is not supported yet");
  }
  if (b.connectedLoadW <= t.npgMaxLoadW && b.units <= t.npgMaxMonthlyUnits * b.months) return done("free", 0, 0);
  if (b.bpl && b.connectedLoadW <= t.bplMaxLoadW && b.units <= t.bplMaxMonthlyUnits * b.months) {
    return done("concession", b.units * paise(t.concessionRate), 0);
  }

  const e = energyPaise(t, b.units, b.months, b.tod);
  const f = fixedCharge(t, b.units, b.months, b.phase);
  return b.units <= telescopicLimit
    ? done("telescopic", e, f)
    : done("flat", e, f, { flatRate: flatRate(t, b.units, b.months) });
}
