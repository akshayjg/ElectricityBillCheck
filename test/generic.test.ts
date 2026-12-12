import { describe, expect, test } from "vitest";
import { annexureF } from "./annexure";
import { computeGeneric, type DomesticTariff, type StateTariffFile } from "../src/engine/generic";
import { TG as TG_FILE } from "../src/tariff/states/TG";

// Kerala written in the generic form. It must reproduce KSEB's own ready reckoner exactly.
const kseb = (from: string, to: string, tele: number[], flat: number[], fixed1: number[]): DomesticTariff => ({
  effectiveFrom: from, effectiveTo: to,
  groups: [
    { maxUnits: 250, slabs: [[50, tele[0]], [100, tele[1]], [150, tele[2]], [200, tele[3]], [250, tele[4]]] },
    { maxUnits: 300, slabs: [[null, flat[0]]] },
    { maxUnits: 350, slabs: [[null, flat[1]]] },
    { maxUnits: 400, slabs: [[null, flat[2]]] },
    { maxUnits: 500, slabs: [[null, flat[3]]] },
    { maxUnits: null, slabs: [[null, flat[4]]] },
  ],
  fixed: { perConnection: [[50, fixed1[0]], [100, fixed1[1]], [150, fixed1[2]], [200, fixed1[3]], [250, fixed1[4]], [300, fixed1[5]], [350, fixed1[6]], [400, fixed1[7]], [500, fixed1[8]], [null, fixed1[9]]] },
  duty: { kind: "pctEnergy", value: 10 },
});
const KSEB: StateTariffFile = {
  state: "KL", discom: "KSEB", regulator: "KSERC", billingMonths: 2,
  periods: [
    kseb("2024-12-05", "2025-03-31", [3.3, 4.15, 5.25, 7.1, 8.35], [6.55, 7.4, 7.75, 8.05, 9.0], [45, 75, 95, 130, 145, 190, 215, 235, 265, 290]),
    kseb("2025-04-01", "2027-03-31", [3.35, 4.25, 5.35, 7.2, 8.5], [6.75, 7.6, 7.95, 8.25, 9.2], [50, 85, 105, 140, 160, 220, 240, 260, 285, 310]),
  ],
  sources: [], gaps: [], notes: [],
};

// Telangana written in the generic form. It must match the dedicated calculator.
const tgPeriod: Omit<DomesticTariff, "effectiveFrom" | "effectiveTo"> = {
  groups: [
    { maxUnits: 100, slabs: [[50, 1.95], [100, 3.1]] },
    { maxUnits: 200, slabs: [[100, 3.4], [200, 4.8]] },
    { maxUnits: null, slabs: [[200, 5.1], [300, 7.7], [400, 9.0], [800, 9.5], [null, 10.0]] },
  ],
  fixed: { perKw: [[800, 10], [null, 50]], kwRounding: "ceil" },
  customer: [[50, 40], [100, 70], [200, 90], [300, 100], [400, 120], [800, 140], [null, 160]],
};
const TG: StateTariffFile = {
  state: "TG", discom: "TGSPDCL/TGNPDCL", regulator: "TGERC", billingMonths: 1,
  periods: [{ effectiveFrom: "2025-05-01", effectiveTo: "2027-03-31", ...tgPeriod }],
  scheme: { kind: "zeroBillUpTo", units: 200, name: "Gruha Jyothi" },
  sources: [], gaps: [], notes: [],
};

const base = { connectedLoadW: 1000, scheme: false };

describe("generic engine reproduces Kerala's ready reckoner (Annexure-F)", () => {
  const rows = annexureF();
  test("revised rates, every two-month row", () => {
    const wrong = rows.filter((r) => computeGeneric(KSEB, { ...base, billDate: "2025-06-01", units: r.units, months: 2 }).energy !== r.rev);
    expect(wrong.slice(0, 5)).toEqual([]);
  });
  test("pre-revised rates, every two-month row", () => {
    const wrong = rows.filter((r) => computeGeneric(KSEB, { ...base, billDate: "2025-03-01", units: r.units, months: 2 }).energy !== r.old);
    expect(wrong.slice(0, 5)).toEqual([]);
  });
  test("the 500 → 501 cliff, totals with fixed charge and 10% duty", () => {
    const at = (units: number) => computeGeneric(KSEB, { ...base, billDate: "2026-11-20", units, months: 2 });
    expect(at(500)).toMatchObject({ energy: 2865, fixed: 320, duty: 286.5, total: 3471.5 });
    expect(at(501)).toMatchObject({ energy: 3381.75, fixed: 440, duty: 338.18, total: 4159.93 });
  });
});

test("the inline Telangana copy matches the real Telangana file", () => {
  for (const u of [0, 100, 101, 150, 200, 201, 800, 801]) {
    const run = (f: StateTariffFile) => computeGeneric(f, { billDate: "2025-08-10", units: u, months: 1, connectedLoadW: 2500, scheme: true }).total;
    expect(run(TG)).toBe(run(TG_FILE));
  }
});

describe("other tariff shapes", () => {
  const simple = (extra: Partial<DomesticTariff> = {}, scheme?: StateTariffFile["scheme"]): StateTariffFile => ({
    state: "XX", discom: "X", regulator: "X", billingMonths: 1, sources: [], gaps: [], notes: [], scheme,
    periods: [{ effectiveFrom: "2025-04-01", effectiveTo: "2027-03-31", groups: [{ maxUnits: null, slabs: [[100, 3], [200, 5], [null, 7]] }], ...extra }],
  });
  const run = (f: StateTariffFile, units: number, more: Partial<Parameters<typeof computeGeneric>[1]> = {}) =>
    computeGeneric(f, { billDate: "2025-06-01", units, months: 1, connectedLoadW: 2000, scheme: false, ...more });

  test("plain telescopic slabs", () => {
    expect(run(simple(), 250).energy).toBe(100 * 3 + 100 * 5 + 50 * 7);
  });
  test("duty per unit, and duty on energy + fixed", () => {
    expect(run(simple({ duty: { kind: "perUnit", value: 0.06 } }), 100).duty).toBe(6);
    expect(run(simple({ fixed: { perKw: [[null, 20]] }, duty: { kind: "pctEnergyFixed", value: 5 } }), 100).duty).toBe(17);
  });
  test("fixed charge per kW of load, exact or rounded up", () => {
    expect(run(simple({ fixed: { perKw: [[null, 20]], kwRounding: "exact" } }), 100, { connectedLoadW: 2500 }).fixed).toBe(50);
    expect(run(simple({ fixed: { perKw: [[null, 20]], kwRounding: "ceil" } }), 100, { connectedLoadW: 2500 }).fixed).toBe(60);
    expect(run(simple({ fixed: { perKw: [[null, 20]], minKw: 1 } }), 100, { connectedLoadW: 400 }).fixed).toBe(20);
  });
  test("two-month bills double the slab limits and the monthly charges", () => {
    const f = { ...simple({ fixed: { perConnection: [[null, 50]] } }), billingMonths: 2 as const };
    expect(run(f, 250, { months: 2 })).toMatchObject({ energy: 200 * 3 + 50 * 5, fixed: 100 }); // limits 200/400
  });
  test("schemes: zero bill up to a limit; first units free; capped subsidy", () => {
    expect(run(simple({}, { kind: "zeroBillUpTo", units: 200, name: "A" }), 200, { scheme: true }).total).toBe(0);
    expect(run(simple({}, { kind: "zeroBillUpTo", units: 200, name: "A" }), 201, { scheme: true }).total).toBe(807);
    expect(run(simple({}, { kind: "freeFirstUnits", units: 100, name: "B" }), 150, { scheme: true }).total).toBe(250);
    const delhi = simple({}, { kind: "cappedSubsidy", freeUpTo: 200, bandUpTo: 400, share: 0.5, cap: 800, name: "C" });
    expect(run(delhi, 200, { scheme: true }).total).toBe(0);
    expect(run(delhi, 300, { scheme: true }).total).toBe(750); // bill 1500, 50% = 750 (under the ₹800 cap)
    expect(run(delhi, 400, { scheme: true }).total).toBe(1400); // bill 2200, 50% = 1100 → capped at 800
    expect(run(delhi, 401, { scheme: true }).total).toBe(2207); // above 400: no subsidy
    expect(run(delhi, 300, { scheme: false }).total).toBe(1500);
  });
  test("capped subsidy with a 100% share: up to the cap off the whole bill (Delhi's 201–400 band)", () => {
    const d = simple({}, { kind: "cappedSubsidy", freeUpTo: 200, bandUpTo: 400, share: 1, cap: 800, name: "D" });
    expect(run(d, 300, { scheme: true }).total).toBe(1500 - 800);
    expect(run(d, 210, { scheme: true }).total).toBe(870 - 800);
  });
  test("personal allowance: zero bill up to the household's own limit; above it, pay all but the allowance's energy; above the cap, all", () => {
    const k = simple({ fixed: { perConnection: [[null, 50]] } }, { kind: "personalAllowance", maxUnits: 200, name: "K" });
    expect(run(k, 90, { scheme: true, allowance: 100 }).total).toBe(0);
    expect(run(k, 120, { scheme: true, allowance: 100 }).total).toBe(150); // energy 100×3 + 20×5 = 400, fixed 50, minus the allowance's energy 300
    expect(run(k, 201, { scheme: true, allowance: 100 }).subsidy).toBe(0);
    expect(run(k, 90, { scheme: true }).subsidy).toBe(0); // no allowance entered: no relief
  });
  test("past the last period: latest rates, provisional; before the first: error", () => {
    expect(run(simple(), 100, { billDate: "2027-06-01" }).provisional).toBe(true);
    expect(() => run(simple(), 100, { billDate: "2020-01-01" })).toThrow(/no tariff/i);
  });
  test("lines are each group boundary and the scheme limit, scaled to the bill", () => {
    const f = { ...simple({}, { kind: "zeroBillUpTo", units: 200, name: "A" }) };
    f.periods[0].groups = [{ maxUnits: 100, slabs: [[null, 3]] }, { maxUnits: null, slabs: [[null, 5]] }];
    expect(linesForTariff(f, "2025-06-01", 1)).toEqual([100, 200]);
    expect(linesForTariff(KSEB, "2026-06-01", 2)).toEqual([500, 600, 700, 800, 1000]);
  });
});

import { linesForTariff } from "../src/engine/generic";

describe("load-based fixed charges and rounding", () => {
  const f = (extra: Partial<DomesticTariff>): StateTariffFile => ({
    state: "XX", discom: "X", regulator: "X", billingMonths: 1, sources: [], gaps: [], notes: [],
    periods: [{ effectiveFrom: "2025-04-01", effectiveTo: "2027-03-31", groups: [{ maxUnits: null, slabs: [[null, 3]] }], ...extra }],
  });
  const run = (t: StateTariffFile, connectedLoadW: number, units = 100) =>
    computeGeneric(t, { billDate: "2025-06-01", units, months: 1, connectedLoadW, scheme: false });

  test("rate per kW chosen by the sanctioned load (after rounding)", () => {
    const t = f({ fixed: { perKwByLoad: [[1, 75], [4, 85], [null, 100]], kwRounding: "ceil" } });
    expect(run(t, 1000).fixed).toBe(75);
    expect(run(t, 2500).fixed).toBe(255); // 3 kW × 85
    expect(run(t, 5000).fixed).toBe(500); // 5 kW × 100
  });
  test("load rounded up to the next half kW", () => {
    const t = f({ fixed: { perKw: [[null, 10]], kwRounding: "ceilHalf" } });
    expect(run(t, 2100).fixed).toBe(25); // 2.5 kW
    expect(run(t, 3000).fixed).toBe(30);
  });
  test("fixed per connection chosen by sanctioned load", () => {
    const t = f({ fixed: { perConnectionByLoad: [[2, 15], [4, 25], [6, 45], [null, 70]] } });
    expect(run(t, 2000).fixed).toBe(15);
    expect(run(t, 3000).fixed).toBe(25);
    expect(run(t, 7000).fixed).toBe(70);
  });
  test("fixed per connection by phase", () => {
    const t = f({ fixed: { perConnectionByPhase: { single: 130, three: 430 } } });
    expect(computeGeneric(t, { billDate: "2025-06-01", units: 100, months: 1, connectedLoadW: 3000, scheme: false, phase: "3" }).fixed).toBe(430);
    expect(run(t, 3000).fixed).toBe(130); // phase defaults to single
  });
  test("surcharge kept separate from duty: % of energy + fixed, or per unit by usage", () => {
    const pct = run(f({ fixed: { perConnection: [[null, 50]] }, surcharge: { pctEnergyFixed: 10 } }), 0, 100);
    expect(pct).toMatchObject({ energy: 300, fixed: 50, surcharge: 35, total: 385 });
    const perUnit = f({ surcharge: { perUnit: [[100, 0.7], [null, 1.0]] } });
    expect(run(perUnit, 0, 100).surcharge).toBe(70);
    expect(run(perUnit, 0, 101).surcharge).toBe(101);
  });
  test("fixed per kW charged in load bands (first 5 kW at one rate, next 5 at another…)", () => {
    const t = f({ fixed: { perKwTiered: [[5, 20], [10, 30], [null, 50]], kwRounding: "ceil" } });
    expect(run(t, 3000).fixed).toBe(60); // 3 × 20
    expect(run(t, 7000).fixed).toBe(160); // 5 × 20 + 2 × 30
    expect(run(t, 12000).fixed).toBe(350); // 100 + 150 + 2 × 50
  });
  test("a monthly minimum charge lifts small bills (by phase)", () => {
    const t = f({ minimum: { single: 100, three: 200 } });
    expect(run(t, 0, 10).total).toBe(100); // energy 30 < 100
    expect(run(t, 0, 50).total).toBe(150); // above the minimum: unchanged
    expect(computeGeneric(t, { billDate: "2025-06-01", units: 50, months: 1, connectedLoadW: 0, scheme: false, phase: "3" }).total).toBe(200);
    expect(computeGeneric(t, { billDate: "2025-06-01", units: 10, months: 2, connectedLoadW: 0, scheme: false }).total).toBe(200); // 2 months
  });
  test("energy groups chosen by sanctioned load (load bands), else the default groups", () => {
    const t = f({
      groups: [{ maxUnits: null, slabs: [[300, 4.25], [null, 7.05]] }],
      groupsByLoad: [
        [2, [{ maxUnits: null, slabs: [[300, 3.85], [null, 7.05]] }]],
        [7, [{ maxUnits: null, slabs: [[300, 4.25], [null, 7.05]] }]],
        [20, [{ maxUnits: null, slabs: [[300, 5.0], [null, 7.05]] }]],
      ],
    });
    expect(run(t, 2000, 100).energy).toBe(385);
    expect(run(t, 2100, 100).energy).toBe(425);
    expect(run(t, 7500, 301).energy).toBe(1507.05);
    expect(run(t, 25000, 100).energy).toBe(425); // no band matches above 20 kW: default groups
  });
  test("fixed-charge rules chosen by sanctioned load band, else the default rule", () => {
    const t = f({ fixed: { perKw: [[300, 0], [null, 50]] }, fixedByLoad: [[5, { perKw: [[300, 0], [null, 50]] }], [null, { perKw: [[null, 75]] }]] });
    expect(run(t, 3000, 200).fixed).toBe(0);
    expect(run(t, 3000, 301).fixed).toBe(150);
    expect(run(t, 6000, 200).fixed).toBe(450);
  });
  test("a minimum charge per kW of load (part of a kW counts as a whole kW)", () => {
    const t = f({ minimum: { perKw: 200 } });
    expect(run(t, 1500, 10).total).toBe(400); // 2 kW × 200; energy 30
    expect(run(t, 1000, 100).total).toBe(300); // 1 kW × 200 = 200 < energy 300
  });
  test("three-month bills triple the slab limits and monthly charges", () => {
    const t = f({ groups: [{ maxUnits: null, slabs: [[100, 3], [null, 5]] }], fixed: { perConnection: [[null, 30]] } });
    expect(computeGeneric(t, { billDate: "2025-06-01", units: 320, months: 3, connectedLoadW: 0, scheme: false })).toMatchObject({ energy: 300 * 3 + 20 * 5, fixed: 90 });
  });
  test("load rounded to the nearest quarter kW", () => {
    const t = f({ fixed: { perKw: [[null, 100]], kwRounding: "roundQuarter" } });
    expect(run(t, 2100).fixed).toBe(200); // 2.1 → 2.0
    expect(run(t, 2200).fixed).toBe(225); // 2.2 → 2.25
  });
  test("load rounded to the nearest kW", () => {
    const t = f({ fixed: { perKw: [[null, 70]], kwRounding: "round" } });
    expect(run(t, 1400).fixed).toBe(70);
    expect(run(t, 1500).fixed).toBe(140);
  });
  test("total rounded to the nearest rupee", () => {
    expect(run(f({ roundTotal: true }), 0, 101).total).toBe(303);
    expect(run(f({ roundTotal: true, groups: [{ maxUnits: null, slabs: [[null, 3.35]] }] }), 0, 101).total).toBe(338); // 338.35
  });
});
