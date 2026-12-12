import { expect, test } from "vitest";
import { computeGeneric } from "../../src/engine/generic";
import { GJ } from "../../src/tariff/states/GJ";

// Hand-worked from the GERC FY 2026-27 Tariff Schedule, Part I §1 Rate: RGP (order pp. 156–157):
// 3.05 (0–50), 3.50 (51–100), 4.15 (101–250), 5.20 (>250) ₹/unit telescopic; fixed ₹15/month (load ≤ 2 kW).
const at = (units: number, more: { billDate?: string; months?: 1 | 2 } = {}) =>
  computeGeneric(GJ, { billDate: "2026-12-11", units, months: 2, connectedLoadW: 2000, scheme: false, ...more });

test("two-month bill, 100 / 101 units: first slab ends at 2×50", () => {
  // 100×3.05 = 305; fixed 2×15 = 30
  expect(at(100)).toMatchObject({ energy: 305, fixed: 30, total: 335 });
  // 305 + 1×3.50
  expect(at(101)).toMatchObject({ energy: 308.5, total: 338.5 });
});

test("two-month bill, 200 / 201 units", () => {
  // 305 + 100×3.50 = 655
  expect(at(200)).toMatchObject({ energy: 655, total: 685 });
  // 655 + 1×4.15
  expect(at(201)).toMatchObject({ energy: 659.15, total: 689.15 });
});

test("two-month bill, 500 / 501 units: top slab starts above 2×250", () => {
  // 655 + 300×4.15 = 1900
  expect(at(500)).toMatchObject({ energy: 1900, total: 1930 });
  // 1900 + 1×5.20
  expect(at(501)).toMatchObject({ energy: 1905.2, total: 1935.2 });
});

test("monthly bill, 250 / 251 units", () => {
  // 50×3.05 + 50×3.50 + 150×4.15 = 152.5 + 175 + 622.5 = 950; fixed 15
  expect(at(250, { months: 1 })).toMatchObject({ energy: 950, fixed: 15, total: 965 });
  expect(at(251, { months: 1 })).toMatchObject({ energy: 955.2, total: 970.2 });
});

test("zero units still pays the fixed charge (§1.5 minimum bill); no duty modelled", () => {
  expect(at(0, { months: 1 })).toMatchObject({ energy: 0, duty: 0, total: 15 });
});

test("dates: FY 2026-27 only; later provisional, earlier unknown", () => {
  expect(at(100, { billDate: "2027-05-01" }).provisional).toBe(true);
  expect(() => at(100, { billDate: "2026-03-15" })).toThrow(/no tariff/i);
});
