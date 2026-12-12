import { expect, test } from "vitest";
import { computeGeneric } from "../../src/engine/generic";
import { AR } from "../../src/tariff/states/AR";

// Hand-worked from APSERC order TP-10 of 2025: Schedule I p.156 (Rs 4.40/kWh flat), Schedule II p.160 (meter rent Rs 20).
const at = (units: number, more: { billDate?: string; connectedLoadW?: number } = {}) =>
  computeGeneric(AR, { billDate: "2026-08-10", units, months: 1, connectedLoadW: 1000, scheme: false, ...more });

test("zero units: only meter rent", () => {
  expect(at(0)).toMatchObject({ energy: 0, fixed: 0, customer: 20, total: 20 });
});
test("100 / 101 units: 440 / 444.40 (no slabs)", () => {
  expect(at(100)).toMatchObject({ energy: 440, total: 460 });
  expect(at(101)).toMatchObject({ energy: 444.4, total: 464.4 });
});
test("1000 units: 4400 + 20", () => {
  expect(at(1000)).toMatchObject({ energy: 4400, total: 4420 });
});
test("no load-based charge", () => {
  expect(at(200, { connectedLoadW: 5000 })).toMatchObject({ fixed: 0, total: 900 });
});
test("effective 1.4.2026 to 31.3.2027", () => {
  expect(() => at(100, { billDate: "2026-03-15" })).toThrow(/no tariff/i);
  expect(at(100, { billDate: "2027-03-31" }).provisional).toBe(false);
  expect(at(100, { billDate: "2027-04-15" }).provisional).toBe(true);
});
