import { expect, test } from "vitest";
import { computeGeneric } from "../../src/engine/generic";
import { WB } from "../../src/tariff/states/WB";

// Hand-worked from WBERC order TP-98/22-23 (20.03.2025), Annexure-3B1 Domestic (Urban) A(DM-U), quarterly slabs
// 102/78/120/300/300/>900 at 504/633/712/752/769/922 paise, ₹30/kVA/month; monthly slabs = ⅓ (§3.3.10): 34/26/40/100/100.
const at = (units: number, more: { billDate?: string; connectedLoadW?: number } = {}) =>
  computeGeneric(WB, { billDate: "2025-08-10", units, months: 1, connectedLoadW: 1000, scheme: false, ...more });

test("34 / 35 and 60 / 61 units", () => {
  expect(at(34)).toMatchObject({ energy: 171.36, fixed: 30, total: 201.36 }); // 34 × 5.04
  expect(at(35).energy).toBe(177.69); // 171.36 + 6.33
  expect(at(60).energy).toBe(335.94); // 171.36 + 26 × 6.33
  expect(at(61).energy).toBe(343.06); // 335.94 + 7.12
});
test("100 / 101, 200 / 201 and 300 / 301 units", () => {
  expect(at(100)).toMatchObject({ energy: 620.74, total: 650.74 }); // 335.94 + 40 × 7.12
  expect(at(101).energy).toBe(628.26); // + 7.52
  expect(at(200).energy).toBe(1372.74); // 620.74 + 100 × 7.52
  expect(at(201).energy).toBe(1380.43); // + 7.69
  expect(at(300).energy).toBe(2141.74); // 1372.74 + 100 × 7.69
  expect(at(301).energy).toBe(2150.96); // + 9.22
});
test("a month at 100 units is one third of the quarterly bill at 300 units", () => {
  // quarterly: 102 × 5.04 + 78 × 6.33 + 120 × 7.12 = 514.08 + 493.74 + 854.40 = 1862.22
  expect(at(100).energy * 3).toBeCloseTo(1862.22, 2);
});
test("₹30 per kVA, no rounding of load", () => {
  expect(at(100, { connectedLoadW: 2500 }).fixed).toBe(75);
});
test("no 2026-27 order: later bills provisional on 2025-26 rates", () => {
  expect(at(100, { billDate: "2026-12-11" })).toMatchObject({ provisional: true, total: 650.74 });
  expect(() => at(100, { billDate: "2025-03-31" })).toThrow(/no tariff/i);
});

test("WBSEDCL bills quarterly: the order's quarterly slabs (102 / 78 / 120 / 300 / 300 kWh) apply to a 3-month bill", () => {
  const r = computeGeneric(WB, { billDate: "2025-08-01", units: 180, months: 3, connectedLoadW: 1000, scheme: false });
  expect(r.energy).toBe(102 * 5.04 + 78 * 6.33); // first two quarterly slabs
  expect(r.fixed).toBe(90); // ₹30/kVA/month × 3 months
});
