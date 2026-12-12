import { expect, test } from "vitest";
import { computeGeneric } from "../../src/engine/generic";
import { TR } from "../../src/tariff/states/TR";

// Hand-worked from TERC TSECL order FY 2026-27 Annexure 2 (p.210): 4.86 / 6.41 / 7.32 / 8.52 after subsidy, telescopic;
// Rs 70/kW/month (§7.6 B), min 1 kW (§7.5.51); meter rent Rs 10 (p.201).
const at = (units: number, more: { billDate?: string; connectedLoadW?: number } = {}) =>
  computeGeneric(TR, { billDate: "2026-08-10", units, months: 1, connectedLoadW: 1000, scheme: false, ...more });

test("50 / 51 units: 50×4.86 = 243; +6.41", () => {
  expect(at(50)).toMatchObject({ energy: 243, fixed: 70, customer: 10, total: 323 });
  expect(at(51)).toMatchObject({ energy: 249.41, total: 329.41 });
});
test("150 / 151 units: 243 + 100×6.41 = 884; +7.32", () => {
  expect(at(150)).toMatchObject({ energy: 884, total: 964 });
  expect(at(151)).toMatchObject({ energy: 891.32, total: 971.32 });
});
test("300 / 301 units: 884 + 150×7.32 = 1982; +8.52", () => {
  expect(at(300)).toMatchObject({ energy: 1982, total: 2062 });
  expect(at(301)).toMatchObject({ energy: 1990.52, total: 2070.52 });
});
test("order's 330-unit example (p.189) with subsidised slabs: 243 + 641 + 1098 + 30×8.52 = 2237.60", () => {
  // At full approved rates the order shows 277 + 693 + 1098 + 255 ≈ 2323.
  expect(at(330)).toMatchObject({ energy: 2237.6, total: 2317.6 });
});
test("load below 1 kW billed as 1 kW; 3 kW → 210", () => {
  expect(at(30, { connectedLoadW: 500 }).fixed).toBe(70);
  expect(at(30, { connectedLoadW: 3000 }).fixed).toBe(210);
});
test("order effective 1.5.2026; after March 2027 provisional", () => {
  expect(() => at(100, { billDate: "2026-04-15" })).toThrow(/no tariff/i);
  expect(at(100, { billDate: "2027-05-01" }).provisional).toBe(true);
});
