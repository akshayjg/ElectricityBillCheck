import { expect, test } from "vitest";
import { computeGeneric } from "../../src/engine/generic";
import { RJ } from "../../src/tariff/states/RJ";

// Hand-worked from RERC FY 2026-27 order Annexure C (p.333) = FY 2025-26 order §4.1.27 (p.116–117).
// Energy telescopic in every category: 0–50 @4.75, 51–150 @6.00, 151–500 @7.00, >500 @7.50.
// Fixed per connection by category: GD-1 ≤150 ₹150, GD-2 ≤300 ₹300, GD-3 ≤500 ₹500, GD-4 >500 ₹800.
const at = (units: number, more: { billDate?: string; months?: 1 | 2 } = {}) =>
  computeGeneric(RJ, { billDate: "2026-08-10", units, months: 1, connectedLoadW: 2000, scheme: false, ...more });

test("50 units: 50×4.75 = 237.50 + ₹150", () => {
  expect(at(50)).toMatchObject({ energy: 237.5, fixed: 150, surcharge: 35, total: 422.5 }); // + Regulatory Surcharge 50 × 0.70 = 35 (≤100 units)
});
test("150 / 151: General Domestic 1 → 2", () => {
  // 150: 237.50 + 100×6 = 837.50; fixed 150
  expect(at(150)).toMatchObject({ energy: 837.5, fixed: 150, surcharge: 150, total: 1137.5 });
  // 151: 837.50 + 7 = 844.50; fixed 300
  expect(at(151)).toMatchObject({ energy: 844.5, fixed: 300, surcharge: 151, total: 1295.5 });
});
test("300 / 301: General Domestic 2 → 3", () => {
  // 300: 837.50 + 150×7 = 1887.50; fixed 300
  expect(at(300)).toMatchObject({ energy: 1887.5, fixed: 300, total: 2487.5 });
  // 301: 1887.50 + 7 = 1894.50; fixed 500
  expect(at(301)).toMatchObject({ energy: 1894.5, fixed: 500, total: 2695.5 });
});
test("500 / 501: General Domestic 3 → 4", () => {
  // 500: 837.50 + 350×7 = 3287.50; fixed 500
  expect(at(500)).toMatchObject({ energy: 3287.5, fixed: 500, total: 4287.5 });
  // 501: 3287.50 + 7.50 = 3295; fixed 800
  expect(at(501)).toMatchObject({ energy: 3295, fixed: 800, total: 4596 });
});
test("two-month bill doubles limits: 300 units stays in GD-1", () => {
  // 100×4.75 = 475 + 200×6 = 1200 → 1675; fixed 2×150 = 300
  expect(at(300, { months: 2 })).toMatchObject({ energy: 1675, fixed: 300, surcharge: 300, total: 2275 }); // 300 units > 2 × 100 → ₹1.00/unit
});
test("periods: FY 2025-26 from 01.10.2025 has the same rates; FY 2026-27 to March 2027", () => {
  expect(at(150, { billDate: "2025-12-01" })).toMatchObject({ provisional: false, total: 1137.5 }); // surcharge also applies from 01.10.2025 (order dated 03.10.2025)
  expect(at(150, { billDate: "2027-05-01" }).provisional).toBe(true);
  expect(() => at(150, { billDate: "2025-09-15" })).toThrow(/no tariff/i);
});
