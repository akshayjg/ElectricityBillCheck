import { expect, test } from "vitest";
import { computeGeneric } from "../../src/engine/generic";
import { MN } from "../../src/tariff/states/MN";

// Hand-worked from MnERC MSPDCL Tariff Order FY 2026-27 §12.3.1 (5.36 / 6.25 / 7.10; ₹65/kW), §12.1.11 (min 0.5 kW),
// §12.7.1 (meter rent ₹10), §12.1.12 (nearest rupee; engine rounds the total).
const at = (units: number, more: { billDate?: string; connectedLoadW?: number } = {}) =>
  computeGeneric(MN, { billDate: "2026-08-10", units, months: 1, connectedLoadW: 1000, scheme: false, ...more });

test("100 units: 100×5.36 = 536 + fixed 65 + meter 10 = 611", () => {
  expect(at(100)).toMatchObject({ energy: 536, fixed: 65, customer: 10, total: 611 });
});
test("101 units: 536 + 6.25 = 542.25; total 617.25 → ₹617", () => {
  expect(at(101)).toMatchObject({ energy: 542.25, total: 617 });
});
test("200 / 201 units: 536 + 625 = 1161 → 1236; +7.10 = 1168.10 → 1243.10 → ₹1243", () => {
  expect(at(200)).toMatchObject({ energy: 1161, total: 1236 });
  expect(at(201)).toMatchObject({ energy: 1168.1, total: 1243 });
});
test("actual load is used: 1.25 kW × 65 = 81.25; 300 units 1161 + 710 = 1871 → 1962.25 → ₹1962", () => {
  expect(at(300, { connectedLoadW: 1250 })).toMatchObject({ energy: 1871, fixed: 81.25, total: 1962 });
});
test("load below 0.5 kW counts as 0.5 kW: 50 units 268 + 32.50 + 10 = 310.50 → ₹311", () => {
  expect(at(50, { connectedLoadW: 360 })).toMatchObject({ fixed: 32.5, total: 311 });
});
test("order effective 1 May 2026; after March 2027 provisional", () => {
  expect(() => at(100, { billDate: "2026-04-15" })).toThrow(/no tariff/i);
  expect(at(100, { billDate: "2027-05-01" })).toMatchObject({ provisional: true, total: 611 });
});
