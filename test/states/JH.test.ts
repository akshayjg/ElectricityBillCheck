import { expect, test } from "vitest";
import { computeGeneric } from "../../src/engine/generic";
import { JH } from "../../src/tariff/states/JH";

// Hand-worked from JSERC JBVNL order 25.03.2026, Chapter 13 Domestic Service – Urban: ₹7.40/kWh all units + ₹100/connection/month.
const at = (units: number, more: { billDate?: string; connectedLoadW?: number } = {}) =>
  computeGeneric(JH, { billDate: "2026-12-11", units, months: 1, connectedLoadW: 1000, scheme: false, ...more });

test("one rate on all units plus ₹100 per connection", () => {
  expect(at(0)).toMatchObject({ energy: 0, fixed: 100, total: 100 });
  expect(at(100)).toMatchObject({ energy: 740, fixed: 100, total: 840 }); // 100 × 7.40 + 100
  expect(at(200).total).toBe(1580); // 1480 + 100
  expect(at(201).total).toBe(1587.4); // 1487.40 + 100
});
test("fixed charge does not depend on load", () => {
  expect(at(150, { connectedLoadW: 4500 })).toMatchObject({ energy: 1110, fixed: 100, total: 1210 });
});
test("free-power scheme is not modelled", () => {
  expect(computeGeneric(JH, { billDate: "2026-12-11", units: 150, months: 1, connectedLoadW: 1000, scheme: true }).subsidy).toBe(0);
});
test("dates outside the order", () => {
  expect(at(100, { billDate: "2027-04-02" }).provisional).toBe(true);
  expect(() => at(100, { billDate: "2026-03-31" })).toThrow(/no tariff/i);
});
