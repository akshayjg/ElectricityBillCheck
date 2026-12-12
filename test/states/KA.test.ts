import { expect, test } from "vitest";
import { computeGeneric } from "../../src/engine/generic";
import { KA } from "../../src/tariff/states/KA";

// Hand-worked from KERC Combined Tariff Order 2025, Annexure-9 Tariff Schedule LT-1 (p.534) and general condition 23.
const at = (units: number, more: { billDate?: string; connectedLoadW?: number } = {}) =>
  computeGeneric(KA, { billDate: "2026-12-11", units, months: 1, connectedLoadW: 1000, scheme: false, ...more });

test("FY2026-27: 100 units, 1 kW: 5.80/unit + ₹150/kW", () => {
  expect(at(100)).toMatchObject({ energy: 580, fixed: 150, total: 730 }); // 100 × 5.80 + 150
});

test("single slab: no jump at any unit count", () => {
  expect(at(200).energy).toBe(1160); // 200 × 5.80
  expect(at(201).energy).toBe(1165.8); // 201 × 5.80
});

test("2 kW, 250 units", () => {
  expect(at(250, { connectedLoadW: 2000 }).total).toBe(1750); // 250 × 5.80 + 2 × 150 = 1450 + 300
});

test("minimum billing 1 kW", () => {
  expect(at(0, { connectedLoadW: 500 })).toMatchObject({ energy: 0, fixed: 150, total: 150 });
});

test("FY2025-26: ₹145/kW, same 5.80/unit", () => {
  expect(at(100, { billDate: "2025-08-10" })).toMatchObject({ fixed: 145, total: 725 }); // 580 + 145
});

test("provisional after March 2027, unknown before April 2025", () => {
  expect(at(100, { billDate: "2027-05-01" }).provisional).toBe(true);
  expect(() => at(100, { billDate: "2025-03-31" })).toThrow(/no tariff/i);
});

test("Gruha Jyothi: zero bill within the household's own entitlement; above it, energy of the entitled units waived", () => {
  const r = (units: number, allowance?: number) =>
    computeGeneric(KA, { billDate: "2026-08-01", units, months: 1, connectedLoadW: 1000, scheme: true, allowance });
  expect(r(90, 100).total).toBe(0);
  expect(r(120, 100).total).toBe(Math.round(120 * 5.8 + 150 - 100 * 5.8)); // ₹266: 20 units × 5.80 + ₹150 fixed
  expect(r(201, 100).subsidy).toBe(0);
});
