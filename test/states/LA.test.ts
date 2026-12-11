import { expect, test } from "vitest";
import { computeGeneric } from "../../src/engine/generic";
import { LA } from "../../src/tariff/states/LA";

// Hand-worked from JERC LPDD Tariff Order FY 2026-27 (18.08.2026), Chapter 11 Schedule 1 Table 11-1 (pp. 192–193):
// ≤200 @ 2.35, 201–400 @ 4.10, >400 @ 4.50 (telescopic, §11.4); fixed ₹13/kW/month.
const at = (units: number, more: { billDate?: string; connectedLoadW?: number } = {}) =>
  computeGeneric(LA, { billDate: "2026-12-11", units, months: 1, connectedLoadW: 3000, scheme: false, ...more });

test("200 / 201 units: 200 × 2.35 = 470; +1 × 4.10; fixed 3 kW × 13 = 39", () => {
  expect(at(200)).toMatchObject({ provisional: false, energy: 470, fixed: 39, total: 509 });
  expect(at(201)).toMatchObject({ energy: 474.1, total: 513.1 });
});
test("400 / 401 units: 470 + 200 × 4.10 = 1290; +1 × 4.50", () => {
  expect(at(400)).toMatchObject({ energy: 1290, total: 1329 });
  expect(at(401)).toMatchObject({ energy: 1294.5, total: 1333.5 });
});
test("order's illustration (p. 193): 600 units, 3 kW → energy 2190, fixed 39, total 2229", () => {
  // 470 + 820 + 200 × 4.50 = 900 → 2190
  expect(at(600)).toMatchObject({ energy: 2190, fixed: 39, total: 2229 });
});
test("fixed charge on contracted load: 1.5 kW × 13 = 19.50", () => {
  expect(at(100, { connectedLoadW: 1500 })).toMatchObject({ energy: 235, fixed: 19.5, total: 254.5 });
});
test("tariff applies from 01.09.2026; after March 2027 provisional", () => {
  expect(() => at(100, { billDate: "2026-08-31" })).toThrow(/no tariff/i);
  expect(at(100, { billDate: "2027-04-15" }).provisional).toBe(true);
});

test("contracted load rounds up to the next 0.5 kW for the fixed charge", () => {
  const r = computeGeneric(LA, { billDate: "2026-10-01", units: 100, months: 1, connectedLoadW: 2100, scheme: false });
  expect(r.fixed).toBe(13 * 2.5);
});
