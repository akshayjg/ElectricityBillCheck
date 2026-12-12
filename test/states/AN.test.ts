import { expect, test } from "vitest";
import { computeGeneric } from "../../src/engine/generic";
import { AN } from "../../src/tariff/states/AN";

// Hand-worked from JERC ED-A&N MYT Order 28.10.2025, Table 123 LTDS-II.
// FY 2026-27: 4.20 / 7.50 / 10.90 / 11.90 / 12.90, ₹35/kW or part; FY 2025-26 (from 01.11.2025): 3.70 / 7.00 / 10.00 / 11.00 / 12.00, ₹30/kW.
const at = (units: number, more: { billDate?: string; connectedLoadW?: number; months?: 1 | 2 } = {}) =>
  computeGeneric(AN, { billDate: "2026-08-10", units, months: 1, connectedLoadW: 1500, scheme: false, ...more });

test("1.5 kW counts as 2 kW: fixed 70; 100 / 101 units 420 → 490; 427.50 → 497.50", () => {
  expect(at(100)).toMatchObject({ energy: 420, fixed: 70, total: 490 });
  expect(at(101)).toMatchObject({ energy: 427.5, total: 497.5 });
});
test("200 / 201 units: 420 + 750 = 1170 → 1240; +10.90 → 1250.90", () => {
  expect(at(200)).toMatchObject({ energy: 1170, total: 1240 });
  expect(at(201)).toMatchObject({ energy: 1180.9, total: 1250.9 });
});
test("300 / 301 units: 1170 + 1090 = 2260 → 2330; +11.90 → 2341.90", () => {
  expect(at(300).total).toBe(2330);
  expect(at(301).total).toBe(2341.9);
});
test("400 / 401 units: 2260 + 1190 = 3450 → 3520; +12.90 → 3532.90", () => {
  expect(at(400).total).toBe(3520);
  expect(at(401).total).toBe(3532.9);
});
test("FY 2025-26 rates: 250 units at 1 kW = 370 + 700 + 500 = 1570 + 30 = 1600", () => {
  expect(at(250, { billDate: "2026-01-10", connectedLoadW: 1000 })).toMatchObject({ energy: 1570, fixed: 30, total: 1600 });
  expect(() => at(100, { billDate: "2025-10-15" })).toThrow(/no tariff/i);
});
test("two-month bill doubles slabs and fixed: 400 units = 200×4.20 + 200×7.50 = 2340 + 2×35 = 2410", () => {
  expect(at(400, { months: 2, connectedLoadW: 1000 })).toMatchObject({ energy: 2340, fixed: 70, total: 2410 });
});
