import { expect, test } from "vitest";
import { computeGeneric } from "../../src/engine/generic";
import { BR } from "../../src/tariff/states/BR";

// Hand-worked from BERC tariff order FY 2026-27, Appendix-1 §2.3 DS-II: 742 paise/kWh all units, Rs 80/kW or part/month.
const at = (units: number, more: { billDate?: string; connectedLoadW?: number; scheme?: boolean } = {}) =>
  computeGeneric(BR, { billDate: "2026-12-11", units, months: 1, connectedLoadW: 1000, scheme: false, ...more });

test("DS-II: one rate on all units", () => {
  // 100 × 7.42 = 742; 1 kW × 80 = 80
  expect(at(100)).toMatchObject({ energy: 742, fixed: 80, total: 822, provisional: false });
  // 300 × 7.42 = 2226; 2.5 kW → 3 kW × 80 = 240
  expect(at(300, { connectedLoadW: 2500 })).toMatchObject({ energy: 2226, fixed: 240, total: 2466 });
});
test("part of a kW counts as a whole kW", () => {
  expect(at(50, { connectedLoadW: 1500 }).fixed).toBe(160); // 2 kW × 80
});
test("125-unit relief: zero bill at 125, full tariff at 126", () => {
  expect(at(125, { scheme: true }).total).toBe(0);
  // 126 × 7.42 = 934.92 + 80 = 1014.92
  expect(at(126, { scheme: true })).toMatchObject({ energy: 934.92, subsidy: 0, total: 1014.92 });
  expect(at(125).total).toBe(1007.5); // without scheme: 927.50 + 80
});
test("only FY 2026-27 is known; later dates provisional", () => {
  expect(at(100, { billDate: "2027-05-01" }).provisional).toBe(true);
  expect(() => at(100, { billDate: "2026-03-15" })).toThrow(/no tariff/i);
});
