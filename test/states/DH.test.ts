import { expect, test } from "vitest";
import { computeGeneric } from "../../src/engine/generic";
import { DH } from "../../src/tariff/states/DH";

// Hand-worked from JERC DNHDDPDCL MYT Order 25.09.2025 Table 10-1 LTDS-II (₹10/kW or part) and
// true-up order 16.06.2026 Table 4-5: regulatory surcharge 8.77% from 01.07.2026 (5% before), on energy + fixed.
// FY 2026-27: 1.85 / 2.50 / 3.15 / 3.25 / 3.80; FY 2025-26 (from 01.10.2025): 1.70 / 2.50 / 3.10 / 3.20 / 3.75.
const at = (units: number, more: { billDate?: string; connectedLoadW?: number } = {}) =>
  computeGeneric(DH, { billDate: "2026-08-10", units, months: 1, connectedLoadW: 1000, scheme: false, ...more });

test("100 / 101 units: 185 + 10 = 195, ×8.77% = 17.10 → 212.10; 187.50 + 10 = 197.50 + 17.32 = 214.82", () => {
  expect(at(100)).toMatchObject({ energy: 185, fixed: 10, surcharge: 17.1, total: 212.1 });
  expect(at(101)).toMatchObject({ energy: 187.5, surcharge: 17.32, total: 214.82 });
});
test("200 / 201 units: 435 + 10 = 445 + 39.03 = 484.03; 438.15 + 10 = 448.15 + 39.30 = 487.45", () => {
  expect(at(200)).toMatchObject({ energy: 435, surcharge: 39.03, total: 484.03 });
  expect(at(201)).toMatchObject({ energy: 438.15, surcharge: 39.3, total: 487.45 });
});
test("400 / 401 units: 435 + 315 + 325 = 1075 → 1085 + 95.15 = 1180.15; 1078.80 → 1088.80 + 95.49 = 1184.29", () => {
  expect(at(400)).toMatchObject({ energy: 1075, total: 1180.15 });
  expect(at(401)).toMatchObject({ energy: 1078.8, total: 1184.29 });
});
test("April–June 2026: FY 2026-27 rates with 5%: 300 units 750 + 10 = 760 + 38 = 798", () => {
  expect(at(300, { billDate: "2026-05-10" })).toMatchObject({ energy: 750, surcharge: 38, total: 798 });
});
test("FY 2025-26 rates with 5%: 300 units 170 + 250 + 310 = 730 + 10 = 740 + 37 = 777", () => {
  expect(at(300, { billDate: "2026-01-10" })).toMatchObject({ energy: 730, surcharge: 37, total: 777 });
  expect(() => at(300, { billDate: "2025-09-15" })).toThrow(/no tariff/i);
});
test("part of a kW counts as a whole kW: 1.2 kW → 2 kW → fixed 20", () => {
  expect(at(100, { connectedLoadW: 1200 }).fixed).toBe(20);
});
