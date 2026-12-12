import { expect, test } from "vitest";
import { computeGeneric } from "../../src/engine/generic";
import { ML } from "../../src/tariff/states/ML";

// Hand-worked from MSERC MePDCL order 26.03.2026 §9.1.1(ii) p.104: 5.00 / 5.04 / 5.10, telescopic; Rs 90/kVA/month.
const at = (units: number, more: { billDate?: string; connectedLoadW?: number } = {}) =>
  computeGeneric(ML, { billDate: "2026-08-10", units, months: 1, connectedLoadW: 1000, scheme: false, ...more });

test("100 / 101 units: 100×5.00 = 500; +5.04", () => {
  expect(at(100)).toMatchObject({ energy: 500, fixed: 90, total: 590 });
  expect(at(101)).toMatchObject({ energy: 505.04, total: 595.04 });
});
test("200 / 201 units: 500 + 100×5.04 = 1004; +5.10", () => {
  expect(at(200)).toMatchObject({ energy: 1004, total: 1094 });
  expect(at(201)).toMatchObject({ energy: 1009.1, total: 1099.1 });
});
test("350 units: 1004 + 150×5.10 = 1769", () => {
  expect(at(350)).toMatchObject({ energy: 1769, total: 1859 });
});
test("fixed Rs 90 per kVA: 2 kW → 180", () => {
  expect(at(50, { connectedLoadW: 2000 })).toMatchObject({ energy: 250, fixed: 180, total: 430 });
});
test("no tariff before 1.4.2026; after March 2027 provisional", () => {
  expect(() => at(100, { billDate: "2026-03-15" })).toThrow(/no tariff/i);
  expect(at(100, { billDate: "2027-05-01" }).provisional).toBe(true);
});
