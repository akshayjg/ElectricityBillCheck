import { expect, test } from "vitest";
import { computeGeneric } from "../../src/engine/generic";
import { OR } from "../../src/tariff/states/OR";

// Hand-worked from OERC RST order FY 2026-27 ¶469 (p.218) and Table-124 MMFC (p.216).
// Slabs ≤50 2.90 | 51–200 4.70 | 201–400 5.70 | >400 6.10; MMFC ₹20 first kW or part + ₹20 each further kW or part.
const at = (units: number, more: { billDate?: string; connectedLoadW?: number } = {}) =>
  computeGeneric(OR, { billDate: "2026-08-10", units, months: 1, connectedLoadW: 1000, scheme: false, ...more });

test("50 / 51 units: 50×2.90 = 145; +4.70 = 149.70; MMFC ₹20", () => {
  expect(at(50)).toMatchObject({ energy: 145, fixed: 20, customer: 0, total: 165 });
  expect(at(51)).toMatchObject({ energy: 149.7, total: 169.7 });
});
test("200 / 201 units: 145 + 150×4.70 = 850; +5.70 = 855.70", () => {
  expect(at(200)).toMatchObject({ energy: 850, total: 870 });
  expect(at(201)).toMatchObject({ energy: 855.7, total: 875.7 });
});
test("400 / 401 units: 850 + 200×5.70 = 1990; +6.10 = 1996.10", () => {
  expect(at(400)).toMatchObject({ energy: 1990, total: 2010 });
  expect(at(401)).toMatchObject({ energy: 1996.1, total: 2016.1 });
});
test("MMFC: 1.5 kW → 2 kW → ₹40; zero load still pays the first kW (₹20)", () => {
  expect(at(100, { connectedLoadW: 1500 }).fixed).toBe(40);
  expect(at(0, { connectedLoadW: 0 })).toMatchObject({ energy: 0, fixed: 20, total: 20 });
});
test("FY 2026-27 period; after March 2027 provisional; none before April 2026", () => {
  expect(at(100, { billDate: "2026-12-11" }).provisional).toBe(false);
  expect(at(100, { billDate: "2027-05-01" }).provisional).toBe(true);
  expect(() => at(100, { billDate: "2026-03-15" })).toThrow(/no tariff/i);
});
