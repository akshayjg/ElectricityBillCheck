import { expect, test } from "vitest";
import { computeGeneric } from "../../src/engine/generic";
import { LD } from "../../src/tariff/states/LD";

// Hand-worked from JERC LED MYT Order 19.09.2025, Part F Tariff Schedule LTDS-II, ₹25/kW or part thereof.
// FY 2026-27: 3.55 / 5.30 / 7.70 / 10.05 / 13.05; FY 2025-26 (from 01.10.2025): 3.30 / 4.95 / 7.15 / 9.35 / 12.15.
const at = (units: number, more: { billDate?: string; connectedLoadW?: number } = {}) =>
  computeGeneric(LD, { billDate: "2026-08-10", units, months: 1, connectedLoadW: 1000, scheme: false, ...more });

test("100 / 101 units: 355 + 25 = 380; 360.30 → 385.30", () => {
  expect(at(100)).toMatchObject({ energy: 355, fixed: 25, total: 380 });
  expect(at(101)).toMatchObject({ energy: 360.3, total: 385.3 });
});
test("200 / 201 units: 355 + 530 = 885 → 910; +7.70 → 917.70", () => {
  expect(at(200).total).toBe(910);
  expect(at(201).total).toBe(917.7);
});
test("300 / 400 / 401 units: 885 + 770 = 1655 → 1680; +1005 = 2660 → 2685; +13.05 → 2698.05", () => {
  expect(at(300).total).toBe(1680);
  expect(at(400).total).toBe(2685);
  expect(at(401).total).toBe(2698.05);
});
test("FY 2025-26: 150 units = 330 + 50×4.95 = 577.50; 2.5 kW counts as 3 kW → fixed 75; total 652.50", () => {
  expect(at(150, { billDate: "2026-01-10", connectedLoadW: 2500 })).toMatchObject({ energy: 577.5, fixed: 75, total: 652.5 });
});
test("before 1 Oct 2025 unknown; after March 2027 provisional", () => {
  expect(() => at(100, { billDate: "2025-09-15" })).toThrow(/no tariff/i);
  expect(at(100, { billDate: "2027-06-01" }).provisional).toBe(true);
});
