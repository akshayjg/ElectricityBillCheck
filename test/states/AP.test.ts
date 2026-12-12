import { expect, test } from "vitest";
import { computeGeneric } from "../../src/engine/generic";
import { AP } from "../../src/tariff/states/AP";

// Hand-worked from APERC RST order FY 2026-27, Ch. XI §1.1 (p.176) and §3.9 customer charges (p.196).
// Slabs 0-30 1.90 | 31-75 3.00 | 76-125 4.50 | 126-225 6.00 | 226-400 8.75 | >400 9.75; fixed ₹10/kW or part.
const at = (units: number, more: { billDate?: string; connectedLoadW?: number } = {}) =>
  computeGeneric(AP, { billDate: "2026-08-10", units, months: 1, connectedLoadW: 1000, scheme: false, ...more });

test("30 / 31 units: 30×1.90 = 57; +1×3.00 = 60; customer ₹25 → ₹30", () => {
  expect(at(30)).toMatchObject({ energy: 57, fixed: 10, customer: 25, total: 92 });
  expect(at(31)).toMatchObject({ energy: 60, customer: 30, total: 100 });
});
test("75 / 76 units: 57 + 45×3 = 192; +4.50 = 196.50; customer ₹30 → ₹45", () => {
  expect(at(75)).toMatchObject({ energy: 192, customer: 30, total: 232 });
  expect(at(76)).toMatchObject({ energy: 196.5, customer: 45, total: 251.5 });
});
test("125 / 126 units: 192 + 50×4.50 = 417; +6.00 = 423; customer ₹45 → ₹50", () => {
  expect(at(125)).toMatchObject({ energy: 417, customer: 45, total: 472 });
  expect(at(126)).toMatchObject({ energy: 423, customer: 50, total: 483 });
});
test("225 / 226 units: 417 + 100×6 = 1017; +8.75 = 1025.75; customer ₹50 → ₹55", () => {
  expect(at(225)).toMatchObject({ energy: 1017, customer: 50, total: 1077 });
  expect(at(226)).toMatchObject({ energy: 1025.75, customer: 55, total: 1090.75 });
});
test("400 / 401 units: 1017 + 175×8.75 = 2548.25; +9.75 = 2558", () => {
  expect(at(400)).toMatchObject({ energy: 2548.25, customer: 55, total: 2613.25 });
  expect(at(401)).toMatchObject({ energy: 2558, customer: 55, total: 2623 });
});
test("fixed ₹10 per kW and part thereof: 2.5 kW → 3 kW → ₹30", () => {
  expect(at(100, { connectedLoadW: 2500 }).fixed).toBe(30);
});
test("FY 2026-27 period; after March 2027 provisional; none before April 2026", () => {
  expect(at(100, { billDate: "2026-12-11" }).provisional).toBe(false);
  expect(at(100, { billDate: "2027-05-01" }).provisional).toBe(true);
  expect(() => at(100, { billDate: "2026-03-15" })).toThrow(/no tariff/i);
});
