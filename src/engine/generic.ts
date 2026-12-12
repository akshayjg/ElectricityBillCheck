// One calculator for every state's domestic tariff, driven by data files in src/tariff/states/.
// All unit limits in the data are MONTHLY; a two-month bill doubles limits and monthly charges.

/** Bill period in months: monthly, two-monthly or quarterly. */
export type BillMonths = 1 | 2 | 3;

/** [upTo monthly units (null = no limit), value] — the first row whose upTo ≥ units applies. */
export type Step<T> = [upTo: number | null, value: T][];
export type Slab = [upTo: number | null, rate: number]; // ₹/unit, telescopic within its group

/**
 * The bill's total units pick ONE group (first group whose maxUnits ≥ units); that group's slabs are applied
 * telescopically. A plain telescopic tariff is one group. Kerala's "one rate on all units above 250" is a group
 * with a single slab. Telangana's LT-I(A)/(B)(i)/(B)(ii) are three groups.
 */
export type Group = { maxUnits: number | null; slabs: Slab[] };

export type Fixed = {
  perConnection?: Step<number>; // ₹/month by monthly units
  perKw?: Step<number>; // ₹/kW/month by monthly units
  perKwByLoad?: [upToKw: number | null, rupees: number][]; // ₹/kW/month, rate chosen by the (rounded) sanctioned load
  perConnectionByLoad?: [upToKw: number | null, rupees: number][]; // ₹/month, chosen by the (rounded) sanctioned load
  perKwTiered?: [upToKw: number | null, rupees: number][]; // ₹/kW/month in load bands, each band at its own rate
  perConnectionByPhase?: { single: number; three: number }; // ₹/month
  // ceil = part of a kW counts as a whole kW; ceilHalf = up to the next 0.5 kW; round = nearest kW; roundQuarter = nearest 0.25 kW
  kwRounding?: "exact" | "ceil" | "ceilHalf" | "round" | "roundQuarter";
  minKw?: number;
};

export type DomesticTariff = {
  effectiveFrom: string; // ISO date, inclusive
  effectiveTo: string; // ISO date, inclusive
  groups: Group[];
  /** Energy groups that depend on sanctioned load: the first band whose upToKw ≥ the load replaces `groups`. */
  groupsByLoad?: [upToKw: number | null, groups: Group[]][];
  fixed?: Fixed;
  /** Fixed-charge rules that depend on sanctioned load: the first band whose upToKw ≥ the load replaces `fixed`. */
  fixedByLoad?: [upToKw: number | null, fixed: Fixed][];
  customer?: Step<number>; // ₹/month (customer charge, meter rent…) by monthly units
  duty?: { kind: "pctEnergy" | "pctEnergyFixed" | "perUnit"; value: number }; // % or ₹/unit
  roundTotal?: boolean; // the bill is rounded to the nearest rupee
  /** Monthly minimum for energy + fixed + customer charges, by phase or per kW (or part) of load; duty and surcharges come on top. */
  minimum?: { single: number; three: number } | { perKw: number };
  /** Regulatory or other surcharges that aren't electricity duty. */
  surcharge?: { pctEnergyFixed?: number; perUnit?: Step<number> };
};

export type Scheme =
  | { kind: "zeroBillUpTo"; units: number; name: string } // whole bill free up to N units/month; above, all payable
  | { kind: "freeFirstUnits"; units: number; name: string } // energy charge of the first N units/month waived
  // Whole bill free up to freeUpTo; up to bandUpTo, share × bill off, at most `cap` ₹/month; above, nothing (Delhi).
  | { kind: "cappedSubsidy"; freeUpTo: number; bandUpTo: number; share: number; cap: number; name: string }
  // Household-specific allowance (Karnataka): zero bill up to the household's own limit; above it, the allowance's
  // energy is waived; above maxUnits, nothing. The allowance comes from the household (setup).
  | { kind: "personalAllowance"; maxUnits: number; name: string };

export type Source = { title: string; url: string; local?: string; pages?: string };

export type StateTariffFile = {
  state: string; // STATES code
  discom: string; // whose tariff this is (other discoms in the state may differ)
  regulator: string;
  billingMonths: BillMonths;
  periods: DomesticTariff[];
  scheme?: Scheme;
  sources: Source[];
  gaps: string[]; // what the official documents didn't settle; check on real bills
  notes: string[];
};

export type GenericInput = { billDate: string; units: number; months: BillMonths; connectedLoadW: number; scheme: boolean; phase?: "1" | "3"; allowance?: number };
export type GenericResult = {
  provisional: boolean;
  energy: number;
  fixed: number;
  customer: number;
  duty: number;
  surcharge: number;
  subsidy: number; // scheme relief already taken off the total
  total: number; // fuel/power-purchase surcharges are extra
};

const paise = (r: number) => Math.round(r * 100);
const rupees = (p: number) => p / 100;
const pick = <T>(table: Step<T>, units: number, months: number) =>
  table.find(([upTo]) => upTo === null || units <= upTo * months)![1];

export function periodFor(f: StateTariffFile, date: string): { t: DomesticTariff; provisional: boolean } {
  const latest = f.periods.reduce((a, b) => (a.effectiveTo > b.effectiveTo ? a : b));
  if (date > latest.effectiveTo) return { t: latest, provisional: true };
  const t = f.periods.find((p) => p.effectiveFrom <= date && date <= p.effectiveTo);
  if (!t) throw new Error(`No tariff known for ${date}`);
  return { t, provisional: false };
}

/** The energy groups for this load: a matching load band, else the default groups. */
function groupsFor(t: DomesticTariff, kw: number): Group[] {
  return t.groupsByLoad?.find(([upTo]) => upTo === null || kw <= upTo)?.[1] ?? t.groups;
}

/** Energy charge in paise for `units` (monthly limits × months), using the group the total falls in. */
function energyPaise(t: DomesticTariff, units: number, months: number, cap = units, kw = 0): number {
  const g = groupsFor(t, kw).find((x) => x.maxUnits === null || units <= x.maxUnits * months)!;
  let left = Math.min(units, cap), prev = 0, sum = 0;
  for (const [upTo, rate] of g.slabs) {
    if (left <= 0) break;
    const take = upTo === null ? left : Math.min(left, upTo * months - prev);
    sum += take * paise(rate);
    left -= take;
    if (upTo !== null) prev = upTo * months;
  }
  return sum;
}

function tieredKwPaise(tiers: [number | null, number][], kw: number): number {
  let prev = 0, sum = 0;
  for (const [upTo, rate] of tiers) {
    const take = Math.max(0, (upTo === null ? kw : Math.min(kw, upTo)) - prev);
    sum += Math.round(take * paise(rate));
    if (upTo === null || kw <= upTo) break;
    prev = upTo;
  }
  return sum;
}

export function computeGeneric(f: StateTariffFile, b: GenericInput): GenericResult {
  if (!Number.isInteger(b.units) || b.units < 0) throw new Error("units must be a whole number ≥ 0");
  const { t, provisional } = periodFor(f, b.billDate);
  const m = b.months;

  const loadKw = b.connectedLoadW / 1000;
  const energy = energyPaise(t, b.units, m, b.units, loadKw);
  const fx = t.fixedByLoad?.find(([upTo]) => upTo === null || loadKw <= upTo)?.[1] ?? t.fixed;
  let kw = b.connectedLoadW / 1000;
  if (fx?.kwRounding === "ceil") kw = Math.ceil(kw);
  if (fx?.kwRounding === "ceilHalf") kw = Math.ceil(kw * 2) / 2;
  if (fx?.kwRounding === "round") kw = Math.round(kw);
  if (fx?.kwRounding === "roundQuarter") kw = Math.round(kw * 4) / 4;
  kw = Math.max(kw, fx?.minKw ?? 0);
  const fixed =
    (fx?.perConnection ? paise(pick(fx.perConnection, b.units, m)) * m : 0) +
    (fx?.perKw ? Math.round(paise(pick(fx.perKw, b.units, m)) * kw) * m : 0) +
    (fx?.perKwByLoad ? Math.round(paise(fx.perKwByLoad.find(([upTo]) => upTo === null || kw <= upTo)![1]) * kw) * m : 0) +
    (fx?.perKwTiered ? tieredKwPaise(fx.perKwTiered, kw) * m : 0) +
    (fx?.perConnectionByLoad ? paise(fx.perConnectionByLoad.find(([upTo]) => upTo === null || kw <= upTo)![1]) * m : 0) +
    (fx?.perConnectionByPhase ? paise(b.phase === "3" ? fx.perConnectionByPhase.three : fx.perConnectionByPhase.single) * m : 0);
  let customer = t.customer ? paise(pick(t.customer, b.units, m)) * m : 0;
  if (t.minimum) {
    const mn = t.minimum;
    const floor = ("perKw" in mn ? paise(mn.perKw) * Math.max(1, Math.ceil(loadKw)) : paise(b.phase === "3" ? mn.three : mn.single)) * m;
    // shortcut: the shortfall is added to the customer line; bills may print it as "minimum charge"
    if (energy + fixed + customer < floor) customer += floor - (energy + fixed + customer);
  }
  const duty =
    !t.duty ? 0
    : t.duty.kind === "perUnit" ? b.units * paise(t.duty.value)
    : Math.round(((t.duty.kind === "pctEnergy" ? energy : energy + fixed) * t.duty.value) / 100);
  const surcharge =
    (t.surcharge?.pctEnergyFixed ? Math.round(((energy + fixed) * t.surcharge.pctEnergyFixed) / 100) : 0) +
    (t.surcharge?.perUnit ? b.units * paise(pick(t.surcharge.perUnit, b.units, m)) : 0);
  const gross = energy + fixed + customer + duty + surcharge;

  let subsidy = 0;
  const s = b.scheme ? f.scheme : undefined;
  if (s?.kind === "zeroBillUpTo" && b.units <= s.units * m) subsidy = gross;
  if (s?.kind === "freeFirstUnits") subsidy = energyPaise(t, b.units, m, s.units * m, loadKw);
  if (s?.kind === "cappedSubsidy") {
    if (b.units <= s.freeUpTo * m) subsidy = gross;
    else if (b.units <= s.bandUpTo * m) subsidy = Math.min(Math.round(gross * s.share), paise(s.cap) * m);
  }
  if (s?.kind === "personalAllowance" && b.allowance && b.units <= s.maxUnits * m) {
    const allow = b.allowance * m;
    subsidy = b.units <= allow ? gross : energyPaise(t, b.units, m, allow, loadKw);
  }

  return {
    provisional,
    energy: rupees(energy),
    fixed: rupees(fixed),
    customer: rupees(customer),
    duty: rupees(duty),
    surcharge: rupees(surcharge),
    subsidy: rupees(subsidy),
    total: t.roundTotal ? Math.round(rupees(gross - subsidy)) : rupees(gross - subsidy),
  };
}

/** Units where the bill jumps: each group boundary, plus the scheme's limit, scaled to the bill. */
export function linesForTariff(f: StateTariffFile, date: string, months: BillMonths): number[] {
  const { t } = periodFor(f, date);
  const lines = new Set(t.groups.map((g) => g.maxUnits).filter((x): x is number => x !== null));
  if (f.scheme?.kind === "zeroBillUpTo") lines.add(f.scheme.units);
  if (f.scheme?.kind === "cappedSubsidy") [f.scheme.freeUpTo, f.scheme.bandUpTo].forEach((x) => lines.add(x));
  if (f.scheme?.kind === "personalAllowance") lines.add(f.scheme.maxUnits);
  return [...lines].sort((a, b) => a - b).map((x) => x * months);
}
