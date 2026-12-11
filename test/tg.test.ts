import { expect, test } from "vitest";
import { computeTgBill } from "../src/engine/tg";

// Hand-worked from TGERC RST order FY 2025-26 §4.2.4 (energy, fixed ₹/kW) and the customer-charge table.
const at = (units: number, extra: Partial<Parameters<typeof computeTgBill>[0]> = {}) =>
  computeTgBill({ billDate: "2025-08-10", units, connectedLoadW: 1000, gruhaJyothi: false, ...extra });

test("LT-I(A) up to 100 units: telescopic 1.95 / 3.10, customer ₹70, fixed ₹10/kW", () => {
  expect(at(100)).toMatchObject({ category: "A", energy: 252.5, customer: 70, fixed: 10, total: 332.5 });
});

test("101 units moves the whole bill to LT-I(B)(i): 3.40 for the first 100", () => {
  expect(at(101)).toMatchObject({ category: "B1", energy: 344.8, customer: 90, total: 444.8 });
});

test("LT-I(B)(ii) above 200 units: 5.10 for the first 200, then 7.70…", () => {
  expect(at(203)).toMatchObject({ category: "B2", energy: 1043.1, customer: 100, total: 1153.1 });
  expect(at(800)).toMatchObject({ energy: 6490, customer: 140, fixed: 10 });
  expect(at(801)).toMatchObject({ energy: 6500, customer: 160, fixed: 50 });
});

test("fixed charge is per kW of contracted load, part of a kW counted as a whole kW", () => {
  expect(at(150, { connectedLoadW: 2500 }).fixed).toBe(30);
});

test("Gruha Jyothi: zero bill up to 200 units; one unit more and the whole bill is payable", () => {
  expect(at(200, { gruhaJyothi: true }).total).toBe(0);
  expect(at(201, { gruhaJyothi: true }).total).toBe(1137.7);
});

test("dates after the last known order are provisional; before the first, an error", () => {
  expect(at(150, { billDate: "2027-05-01" }).provisional).toBe(true);
  expect(at(150).provisional).toBe(false);
  expect(at(150, { billDate: "2026-12-11" })).toMatchObject({ provisional: false, total: 680 }); // FY 2026-27 order: same rates
  expect(() => at(150, { billDate: "2025-04-15" })).toThrow(/no tariff/i);
});
