import { expect, test } from "vitest";
import { computeGeneric } from "../../src/engine/generic";
import { NL } from "../../src/tariff/states/NL";

// Hand-worked from NERC MYT Order 28.03.2025, Table 8.3 (5.90 / 6.40 / 7.15 / 7.80, telescopic),
// public lighting ₹10 (Table 8.3 note) + single-phase meter rent ₹20 (Table 8.5 C(i)) = ₹30/month.
const at = (units: number, more: { billDate?: string } = {}) =>
  computeGeneric(NL, { billDate: "2025-08-10", units, months: 1, connectedLoadW: 1000, scheme: false, ...more });

test("30 / 31 units: 30×5.90 = 177 → 207; 177 + 6.40 = 183.40 → 213.40", () => {
  expect(at(30)).toMatchObject({ energy: 177, fixed: 0, customer: 30, total: 207 });
  expect(at(31)).toMatchObject({ energy: 183.4, total: 213.4 });
});
test("100 / 101 units: 177 + 70×6.40 = 625 → 655; +7.15 = 632.15 → 662.15", () => {
  expect(at(100)).toMatchObject({ energy: 625, total: 655 });
  expect(at(101)).toMatchObject({ energy: 632.15, total: 662.15 });
});
test("250 / 251 units: 625 + 150×7.15 = 1697.50 → 1727.50; +7.80 = 1705.30 → 1735.30", () => {
  expect(at(250)).toMatchObject({ energy: 1697.5, total: 1727.5 });
  expect(at(251)).toMatchObject({ energy: 1705.3, total: 1735.3 });
});
test("FY 2025-26 order only: bills from April 2026 are provisional", () => {
  expect(at(100, { billDate: "2026-12-11" })).toMatchObject({ provisional: true, total: 655 });
  expect(() => at(100, { billDate: "2025-03-15" })).toThrow(/no tariff/i);
});

test("monthly minimum: ₹200 per kW or part of a kW (urban, Table 8.3)", () => {
  const r = computeGeneric(NL, { billDate: "2025-08-01", units: 10, months: 1, connectedLoadW: 1500, scheme: false });
  expect(r.total).toBe(400); // 10 × 5.90 = 59 + ₹30 lighting/meter rent = 89 → minimum 2 kW × 200 = 400
});
