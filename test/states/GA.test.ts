import { expect, test } from "vitest";
import { computeGeneric } from "../../src/engine/generic";
import { GA } from "../../src/tariff/states/GA";

// Hand-worked from JERC ED-Goa MYT order (30.09.2025) §10.1 Table 187, LTDS-II FY 2026-27:
// 2.10 (0–100), 3.10 (101–200), 4.15 (201–300), 5.45 (301–400), 6.60 (>400) ₹/unit telescopic;
// fixed ₹25 per kW or part thereof per month; duty 20 paise/unit (Goa notification 120/02/CEE/TECH/COM).
const at = (units: number, more: { billDate?: string; months?: 1 | 2; connectedLoadW?: number } = {}) =>
  computeGeneric(GA, { billDate: "2026-12-11", units, months: 1, connectedLoadW: 2000, scheme: false, ...more });

test("100 / 101 units", () => {
  // 100×2.10 = 210; fixed 2 kW×25 = 50; duty 100×0.20 = 20
  expect(at(100)).toMatchObject({ energy: 210, fixed: 50, duty: 20, total: 280 });
  // 210 + 3.10 = 213.10; duty 20.20
  expect(at(101)).toMatchObject({ energy: 213.1, duty: 20.2, total: 283.3 });
});

test("200 / 201 and 300 units", () => {
  // 210 + 100×3.10 = 520; duty 40
  expect(at(200)).toMatchObject({ energy: 520, total: 610 });
  // 520 + 4.15; duty 40.20
  expect(at(201)).toMatchObject({ energy: 524.15, total: 614.35 });
  // 520 + 100×4.15 = 935; duty 60
  expect(at(300)).toMatchObject({ energy: 935, total: 1045 });
});

test("400 / 401 units", () => {
  // 935 + 100×5.45 = 1480; duty 80
  expect(at(400)).toMatchObject({ energy: 1480, total: 1610 });
  // 1480 + 6.60; duty 80.20
  expect(at(401)).toMatchObject({ energy: 1486.6, total: 1616.8 });
});

test("part of a kW counts as a whole kW", () => {
  expect(at(100, { connectedLoadW: 2500 }).fixed).toBe(75);
});

test("FY 2025-26 rates from 1 Oct 2025: 1.95 / 2.90", () => {
  // 100×1.95 + 50×2.90 = 195 + 145 = 340; fixed 50; duty 30
  expect(at(150, { billDate: "2025-12-10" })).toMatchObject({ energy: 340, total: 420 });
});

test("bi-monthly bill doubles slabs and fixed charge (LT terms ¶1)", () => {
  // 200×2.10 + 50×3.10 = 420 + 155 = 575; fixed 2×50 = 100; duty 250×0.20 = 50
  expect(at(250, { months: 2 })).toMatchObject({ energy: 575, fixed: 100, duty: 50, total: 725 });
});

test("dates: before Oct 2025 unknown, after March 2027 provisional", () => {
  expect(() => at(100, { billDate: "2025-09-15" })).toThrow(/no tariff/i);
  expect(at(100, { billDate: "2027-04-15" }).provisional).toBe(true);
});
