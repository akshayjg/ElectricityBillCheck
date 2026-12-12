import { expect, test } from "vitest";
import { computeGeneric } from "../../src/engine/generic";
import { PY } from "../../src/tariff/states/PY";

// Hand-worked from JERC PED MYT order 24-09-2025, Table 9-2 (p.242) LTDS-II, LT terms §1 (p.260), §6.2.5 (p.211).
// Two-month bills: slabs 100/200/300/400 become 200/400/600/800; fixed ₹35/kW × 2 months; +10% surcharge.
const at = (units: number, more: { billDate?: string; connectedLoadW?: number; months?: 1 | 2 } = {}) =>
  computeGeneric(PY, { billDate: "2026-12-11", units, months: 2, connectedLoadW: 2000, scheme: false, ...more });

test("200 units / 2 months, 2 kW: all at 2.90", () => {
  // energy 200 × 2.90 = 580; fixed 35 × 2 kW × 2 = 140; surcharge 10% × 720 = 72
  expect(at(200)).toMatchObject({ energy: 580, fixed: 140, surcharge: 72, total: 792 });
});

test("201 units: first unit at 4.20", () => {
  // energy 580 + 4.20 = 584.20; surcharge 10% × 724.20 = 72.42
  expect(at(201)).toMatchObject({ energy: 584.2, surcharge: 72.42, total: 796.62 });
});

test("800 / 801 units: top slab 7.90 starts above 800", () => {
  // 580 + 200 × 4.20 + 200 × 6.20 + 200 × 7.70 = 580 + 840 + 1240 + 1540 = 4200; (4200 + 140) × 1.1
  expect(at(800)).toMatchObject({ energy: 4200, total: 4774 });
  // 4200 + 7.90 = 4207.90; surcharge 434.79
  expect(at(801)).toMatchObject({ energy: 4207.9, surcharge: 434.79, total: 4782.69 });
});

test("1000 units: every slab", () => {
  // 4200 + 200 × 7.90 = 5780; fixed 140; surcharge 592
  expect(at(1000)).toMatchObject({ energy: 5780, total: 6512 });
});

test("part of a kW counts as a whole kW", () => {
  expect(at(200, { connectedLoadW: 2500 }).fixed).toBe(210); // 35 × 3 kW × 2 months
});

test("monthly bill: 100 units, 1 kW", () => {
  // 100 × 2.90 = 290; fixed 35; surcharge 32.50
  expect(at(100, { months: 1, connectedLoadW: 1000 })).toMatchObject({ energy: 290, fixed: 35, total: 357.5 });
});

test("FY 2025-26 same rates from Oct 2025; provisional after March 2027", () => {
  expect(at(200, { billDate: "2025-11-01" })).toMatchObject({ provisional: false, total: 792 });
  expect(at(200, { billDate: "2027-05-01" }).provisional).toBe(true);
  expect(() => at(200, { billDate: "2025-09-30" })).toThrow(/no tariff/i);
});
