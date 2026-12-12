import { expect, test } from "vitest";
import { computeGeneric } from "../../src/engine/generic";
import { MZ } from "../../src/tariff/states/MZ";

// Hand-worked from MZERC P&ED Tariff Order FY 2026-27, Appendix §2.2 Option-1 (4.90 / 7.10 / 8.20; ₹50/kW),
// §1.10 (min 0.5 kW), §7.1.1 (meter rent ₹20), §1.12 (nearest rupee; engine rounds the total).
const at = (units: number, more: { billDate?: string; connectedLoadW?: number } = {}) =>
  computeGeneric(MZ, { billDate: "2026-08-10", units, months: 1, connectedLoadW: 1000, scheme: false, ...more });

test("100 units: 490 + fixed 50 + meter 20 = 560", () => {
  expect(at(100)).toMatchObject({ energy: 490, fixed: 50, customer: 20, total: 560 });
});
test("101 units: 490 + 7.10 = 497.10; total 567.10 → ₹567", () => {
  expect(at(101)).toMatchObject({ energy: 497.1, total: 567 });
});
test("200 / 201 units: 490 + 710 = 1200 → 1270; +8.20 = 1208.20 → 1278.20 → ₹1278", () => {
  expect(at(200)).toMatchObject({ energy: 1200, total: 1270 });
  expect(at(201)).toMatchObject({ energy: 1208.2, total: 1278 });
});
test("350 units at 2 kW: 1200 + 150×8.20 = 2430; fixed 100; total 2550", () => {
  expect(at(350, { connectedLoadW: 2000 })).toMatchObject({ energy: 2430, fixed: 100, total: 2550 });
});
test("load below 0.5 kW counts as 0.5 kW: 20 units 98 + 25 + 20 = 143", () => {
  expect(at(20, { connectedLoadW: 300 })).toMatchObject({ fixed: 25, total: 143 });
});
test("order effective 1 April 2026; after March 2027 provisional", () => {
  expect(() => at(100, { billDate: "2026-03-15" })).toThrow(/no tariff/i);
  expect(at(100, { billDate: "2027-04-10" }).provisional).toBe(true);
});
