import { expect, test } from "vitest";
import { computeGeneric } from "../../src/engine/generic";
import { UP } from "../../src/tariff/states/UP";

// Hand-worked from UPERC Tariff Order FY 2026-27, Rate Schedule LMV-1 3(c)(2) (p.422), tariff payable column:
// ₹110/kW/month; 0–150 @5.50, 151–300 @6.00, >300 @6.50 (telescopic, §8.2.1).
const at = (units: number, more: { billDate?: string; connectedLoadW?: number } = {}) =>
  computeGeneric(UP, { billDate: "2026-08-10", units, months: 1, connectedLoadW: 1000, scheme: false, ...more });

test("100 / 101 units: same 5.50 rate either side of the 100-unit line", () => {
  expect(at(100)).toMatchObject({ energy: 550, fixed: 110, total: 660 });
  expect(at(101)).toMatchObject({ energy: 555.5, total: 666 }); // 665.50 rounded to the rupee (GP 9)
});
test("150 / 151 units", () => {
  // 150×5.50 = 825; 151: 825 + 6 = 831
  expect(at(150)).toMatchObject({ energy: 825, total: 935 });
  expect(at(151)).toMatchObject({ energy: 831, total: 941 });
});
test("300 / 301 units", () => {
  // 300: 825 + 150×6 = 1725; 301: 1725 + 6.50 = 1731.50
  expect(at(300)).toMatchObject({ energy: 1725, total: 1835 });
  expect(at(301)).toMatchObject({ energy: 1731.5, total: 1842 });
});
test("fractional contracted load counts as the next kW (General Provision 1)", () => {
  expect(at(200, { connectedLoadW: 2500 }).fixed).toBe(330); // 3 kW × 110
});
test("FY 2025-26 order had the same payable rates; earlier dates unknown; after March 2027 provisional", () => {
  expect(at(150, { billDate: "2026-01-15" })).toMatchObject({ provisional: false, total: 935 });
  expect(at(150, { billDate: "2027-05-01" }).provisional).toBe(true);
  expect(() => at(150, { billDate: "2025-11-01" })).toThrow(/no tariff/i);
});
