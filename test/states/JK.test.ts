import { expect, test } from "vitest";
import { computeGeneric } from "../../src/engine/generic";
import { JK } from "../../src/tariff/states/JK";

// Hand-worked from JERC JPDCL/KPDCL Tariff Order FY 2026-27 (20.08.2026), Chapter 10 Schedule 1 Table 10-1
// (pp. 280–281): ≤200 @ 2.45, 201–400 @ 4.20, >400 @ 4.60 (telescopic, §10.4); fixed ₹10/kW/month.
const at = (units: number, more: { billDate?: string; connectedLoadW?: number } = {}) =>
  computeGeneric(JK, { billDate: "2026-12-11", units, months: 1, connectedLoadW: 3000, scheme: false, ...more });

test("200 / 201 units: 200 × 2.45 = 490; +1 × 4.20; fixed 3 kW × 10 = 30", () => {
  expect(at(200)).toMatchObject({ provisional: false, energy: 490, fixed: 30, total: 520 });
  expect(at(201)).toMatchObject({ energy: 494.2, total: 524.2 });
});
test("400 / 401 units: 490 + 200 × 4.20 = 1330; +1 × 4.60", () => {
  expect(at(400)).toMatchObject({ energy: 1330, total: 1360 });
  expect(at(401)).toMatchObject({ energy: 1334.6, total: 1364.6 });
});
test("order's illustration case, 500 units at 3 kW, worked from the slab table", () => {
  // 490 + 840 + 100 × 4.60 = 1790; +30 = 1820 (the order's illustration prints 2035; see gaps)
  expect(at(500)).toMatchObject({ energy: 1790, total: 1820 });
});
test("fixed charge on contracted load: 1.5 kW × 10 = 15", () => {
  expect(at(100, { connectedLoadW: 1500 })).toMatchObject({ energy: 245, fixed: 15, total: 260 });
});
test("tariff applies from 01.09.2026; after March 2027 provisional", () => {
  expect(() => at(100, { billDate: "2026-08-31" })).toThrow(/no tariff/i);
  expect(at(100, { billDate: "2026-09-01" }).provisional).toBe(false);
  expect(at(100, { billDate: "2027-04-15" }).provisional).toBe(true);
});

test("contracted load rounds up to the next 0.5 kW for the fixed charge", () => {
  const r = computeGeneric(JK, { billDate: "2026-10-01", units: 100, months: 1, connectedLoadW: 2100, scheme: false });
  expect(r.fixed).toBe(10 * 2.5);
});
