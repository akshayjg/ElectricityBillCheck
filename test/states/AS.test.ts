import { expect, test } from "vitest";
import { computeGeneric } from "../../src/engine/generic";
import { AS } from "../../src/tariff/states/AS";

// Hand-worked from AERC APDCL order 06.03.2026, Table 114 (p.210) and Ch.10 (p.238): effective Domestic A rates
// 4.25 (≤120) / 6.30 (121–240) / 7.20 (241–300) / 7.40 (301–500) / 8.19 (balance), telescopic; Rs 70/kW/month.
const at = (units: number, more: { billDate?: string; connectedLoadW?: number } = {}) =>
  computeGeneric(AS, { billDate: "2026-08-10", units, months: 1, connectedLoadW: 1000, scheme: false, ...more });

test("120 / 121 units: 120×4.25 = 510; +6.30", () => {
  expect(at(120)).toMatchObject({ energy: 510, fixed: 70, total: 580 });
  expect(at(121)).toMatchObject({ energy: 516.3, total: 586.3 });
});
test("240 / 241 units: 510 + 120×6.30 = 1266; +7.20", () => {
  expect(at(240)).toMatchObject({ energy: 1266, total: 1336 });
  expect(at(241)).toMatchObject({ energy: 1273.2, total: 1343.2 });
});
test("300 / 301 units: 1266 + 60×7.20 = 1698; +7.40", () => {
  expect(at(300)).toMatchObject({ energy: 1698, total: 1768 });
  expect(at(301)).toMatchObject({ energy: 1705.4, total: 1775.4 });
});
test("500 / 501 units: 1698 + 200×7.40 = 3178; +8.19", () => {
  expect(at(500)).toMatchObject({ energy: 3178, total: 3248 });
  expect(at(501)).toMatchObject({ energy: 3186.19, total: 3256.19 });
});
test("fixed charge Rs 70/kW: 3 kW → 210", () => {
  expect(at(100, { connectedLoadW: 3000 })).toMatchObject({ energy: 425, fixed: 210, total: 635 });
});
test("no tariff before 1.4.2026; after March 2027 provisional", () => {
  expect(() => at(100, { billDate: "2026-03-15" })).toThrow(/no tariff/i);
  expect(at(100, { billDate: "2027-05-01" }).provisional).toBe(true);
});
