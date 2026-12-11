import { expect, test } from "vitest";
import { computeGeneric } from "../../src/engine/generic";
import { TG } from "../../src/tariff/states/TG";

// Hand-worked from TGERC RST order FY 2025-26 §4.2.4 and the customer-charge table.
const at = (units: number, more: { billDate?: string; connectedLoadW?: number; scheme?: boolean } = {}) =>
  computeGeneric(TG, { billDate: "2025-08-10", units, months: 1, connectedLoadW: 1000, scheme: false, ...more });

test("LT-I(A) up to 100 units: 1.95 / 3.10, customer ₹70, fixed ₹10/kW", () => {
  expect(at(100)).toMatchObject({ energy: 252.5, customer: 70, fixed: 10, total: 332.5 });
});
test("101 units moves the whole bill to LT-I(B)(i)", () => {
  expect(at(101)).toMatchObject({ energy: 344.8, customer: 90, total: 444.8 });
});
test("LT-I(B)(ii) above 200 units", () => {
  expect(at(203)).toMatchObject({ energy: 1043.1, customer: 100, total: 1153.1 });
  expect(at(800)).toMatchObject({ energy: 6490, customer: 140, fixed: 10 });
  expect(at(801)).toMatchObject({ energy: 6500, customer: 160, fixed: 50 });
});
test("part of a kW counts as a whole kW", () => {
  expect(at(150, { connectedLoadW: 2500 }).fixed).toBe(30);
});
test("Gruha Jyothi: zero bill up to 200; at 201 the whole bill is payable", () => {
  expect(at(200, { scheme: true }).total).toBe(0);
  expect(at(201, { scheme: true }).total).toBe(1137.7);
});
test("FY 2026-27 has the same rates; after March 2027 provisional", () => {
  expect(at(150, { billDate: "2026-12-11" })).toMatchObject({ provisional: false, total: 680 });
  expect(at(150, { billDate: "2027-05-01" }).provisional).toBe(true);
  expect(() => at(150, { billDate: "2025-04-15" })).toThrow(/no tariff/i);
});
