import { expect, test } from "vitest";
import { computeGeneric } from "../../src/engine/generic";
import { MP } from "../../src/tariff/states/MP";

// Hand-worked from MPERC RST order FY 2026-27, Tariff Schedule LV 1.2(i) urban (p.200–201).
// Energy telescopic: 0–50 @4.71, 51–150 @5.67, 151–300 @7.05, >300 @7.24.
const at = (units: number, billDate = "2026-08-10") =>
  computeGeneric(MP, { billDate, units, months: 1, connectedLoadW: 2000, scheme: false });

test("50 units: 50×4.71 = 235.50, fixed ₹81", () => {
  expect(at(50)).toMatchObject({ energy: 235.5, fixed: 81, total: 317 }); // 316.50 rounded to the rupee
});
test("51 units: 235.50 + 5.67 = 241.17, fixed jumps to ₹134", () => {
  expect(at(51)).toMatchObject({ energy: 241.17, fixed: 134, total: 375 });
});
test("150 / 151: fixed moves to ₹30 per 0.1 kW, 0.1 kW per 15 units", () => {
  // 150: 235.50 + 100×5.67 = 802.50; fixed 134
  expect(at(150)).toMatchObject({ energy: 802.5, fixed: 134, total: 937 });
  // 151: 802.50 + 7.05 = 809.55; ⌈151/15⌉ = 11 → 1.1 kW × ₹300 = 330
  expect(at(151)).toMatchObject({ energy: 809.55, fixed: 330, total: 1140 });
});
test("order's own examples: 155 units → 1.1 kW, 350 units → 2.4 kW", () => {
  // 155: 802.50 + 5×7.05 = 837.75; fixed 11×30 = 330
  expect(at(155)).toMatchObject({ energy: 837.75, fixed: 330 });
  // 350: 802.50 + 150×7.05 + 50×7.24 = 802.50 + 1057.50 + 362 = 2222; fixed 24×30 = 720
  expect(at(350)).toMatchObject({ energy: 2222, fixed: 720, total: 2942 });
});
test("300 / 301 slab boundary", () => {
  // 300: 802.50 + 1057.50 = 1860; fixed 20×30 = 600
  expect(at(300)).toMatchObject({ energy: 1860, fixed: 600, total: 2460 });
  // 301: 1860 + 7.24 = 1867.24; fixed ⌈301/15⌉ = 21 → 630
  expect(at(301)).toMatchObject({ energy: 1867.24, fixed: 630, total: 2497 });
});
test("period: FY 2026-27 only; before April 2026 unknown, after March 2027 provisional", () => {
  expect(at(100, "2026-12-11").provisional).toBe(false);
  expect(at(100, "2027-05-01").provisional).toBe(true);
  expect(() => at(100, "2026-03-15")).toThrow(/no tariff/i);
});
