import { TG_LT1, type TgCategory, type TgTariff } from "../tariff/tg-lt1";

export type TgBillInput = { billDate: string; units: number; connectedLoadW: number; gruhaJyothi: boolean };
export type TgBillResult = {
  provisional: boolean;
  category: TgCategory;
  energy: number;
  fixed: number;
  customer: number;
  total: number; // energy + fixed + customer charge; electricity duty and fuel surcharge are extra
};

const paise = (r: number) => Math.round(r * 100);
const pick = <T>(table: [number | null, T][], units: number) => table.find(([upTo]) => upTo === null || units <= upTo)![1];

function tariffFor(date: string): { t: TgTariff; provisional: boolean } {
  const latest = TG_LT1.reduce((a, b) => (a.effectiveTo > b.effectiveTo ? a : b));
  if (date > latest.effectiveTo) return { t: latest, provisional: true };
  const t = TG_LT1.find((x) => x.effectiveFrom <= date && date <= x.effectiveTo);
  if (!t) throw new Error(`No tariff known for ${date}`);
  return { t, provisional: false };
}

/** A Telangana domestic bill for one month. The month's units pick the category; slabs are telescopic within it. */
export function computeTgBill(b: TgBillInput): TgBillResult {
  if (!Number.isInteger(b.units) || b.units < 0) throw new Error("units must be a whole number ≥ 0");
  const { t, provisional } = tariffFor(b.billDate);
  const cat = t.categories.find((c) => c.maxUnits === null || b.units <= c.maxUnits)!;
  let left = b.units, prev = 0, energy = 0;
  for (const [upTo, rate] of cat.slabs) {
    const take = upTo === null ? left : Math.min(left, upTo - prev);
    energy += take * paise(rate);
    left -= take;
    prev = upTo ?? prev;
  }
  // shortcut: "per kW" read as per kW or part thereof; confirm on real bills.
  const fixed = Math.ceil(b.connectedLoadW / 1000) * pick(t.fixedPerKw, b.units);
  const customer = pick(t.customer, b.units);
  const free = b.gruhaJyothi && b.units <= t.gruhaJyothiUnits;
  const total = free ? 0 : (energy + paise(fixed) + paise(customer)) / 100;
  return { provisional, category: cat.id, energy: energy / 100, fixed, customer, total };
}
