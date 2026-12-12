import { expect, test } from "vitest";
import { computeGeneric } from "../../src/engine/generic";
import { CH } from "../../src/tariff/states/CH";

// Hand-worked from JERC CPDL MYT order 30.10.2025, Table 121 (p.149): LTDS-II, ₹30/kW or part thereof per month.
const at = (units: number, more: { billDate?: string; months?: 1 | 2; connectedLoadW?: number } = {}) =>
  computeGeneric(CH, { billDate: "2026-08-10", units, months: 1, connectedLoadW: 2000, scheme: false, ...more });

test("FY 2026-27: 100 / 101 units", () => {
  // 100 × 2.95 = 295 + 2 × 30
  expect(at(100)).toMatchObject({ energy: 295, fixed: 60, total: 355 });
  expect(at(101)).toMatchObject({ energy: 298.75, total: 358.75 });
});
test("200 / 201 and 300 / 301 units", () => {
  // 295 + 100 × 3.75 = 670; + 4.80
  expect(at(200).energy).toBe(670);
  expect(at(201).energy).toBe(674.8);
  // 670 + 480 = 1150; + 5.00
  expect(at(300).energy).toBe(1150);
  expect(at(301).energy).toBe(1155);
});
test("400 / 401 units", () => {
  // 1150 + 500 = 1650; + 5.40
  expect(at(400)).toMatchObject({ energy: 1650, total: 1710 });
  expect(at(401)).toMatchObject({ energy: 1655.4, total: 1715.4 });
});
test("part of a kW counts as a whole kW", () => {
  expect(at(150, { connectedLoadW: 2500 }).fixed).toBe(90);
});
test("FY 2025-26 (from 1 Nov 2025): first slab 2.80", () => {
  // 100 × 2.80 = 280 + 60
  expect(at(100, { billDate: "2026-01-15" })).toMatchObject({ energy: 280, total: 340 });
  // two-month bill (before monthly billing): 200 units = 100 × 2.80 × 2 = 560; fixed 60 × 2
  expect(at(200, { billDate: "2025-12-20", months: 2 })).toMatchObject({ energy: 560, fixed: 120, total: 680 });
  expect(() => at(100, { billDate: "2025-10-15" })).toThrow(/no tariff/i);
  expect(at(100, { billDate: "2027-04-15" }).provisional).toBe(true);
});
