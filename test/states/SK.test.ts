import { expect, test } from "vitest";
import { computeGeneric } from "../../src/engine/generic";
import { SK } from "../../src/tariff/states/SK";

// Hand-worked from SSERC FY 2026-27 order Table 9.2 / Appendix I (2.40 / 3.40 / 4.40 / 4.90 / 5.40, from 01.07.2026)
// and FY 2025-26 order Appendix I (1.60 / 2.60 / 3.60 / 4.10 / 4.60). No fixed charge.
const at = (units: number, billDate = "2026-12-11") =>
  computeGeneric(SK, { billDate, units, months: 1, connectedLoadW: 2000, scheme: false });

test("first slabs either side of 50 and 100", () => {
  expect(at(50)).toMatchObject({ energy: 120, fixed: 0, total: 120 }); // 50 × 2.40
  expect(at(51).total).toBe(123.4); // 120 + 3.40
  expect(at(100).total).toBe(290); // 120 + 50 × 3.40
  expect(at(101).total).toBe(294.4); // 290 + 4.40
});
test("200/201 and 400/401", () => {
  expect(at(200).total).toBe(730); // 290 + 100 × 4.40
  expect(at(201).total).toBe(734.9); // 730 + 4.90
  expect(at(400).total).toBe(1710); // 730 + 200 × 4.90
  expect(at(401).total).toBe(1715.4); // 1710 + 5.40
});
test("FY 2025-26 rates apply until 30 June 2026", () => {
  // 50 × 1.60 + 50 × 2.60 + 50 × 3.60 = 80 + 130 + 180
  expect(at(150, "2026-06-30")).toMatchObject({ total: 390, provisional: false });
  // 50 × 2.40 + 50 × 3.40 + 50 × 4.40 = 120 + 170 + 220
  expect(at(150, "2026-07-01").total).toBe(510);
});
test("dates outside the orders", () => {
  expect(at(150, "2027-04-15").provisional).toBe(true);
  expect(() => at(150, "2025-03-31")).toThrow(/no tariff/i);
});

test("monthly minimum charge: ₹100 single / ₹200 three phase (FY 2026-27)", () => {
  const r = (units: number, phase: "1" | "3") => computeGeneric(SK, { billDate: "2026-08-01", units, months: 1, connectedLoadW: 2000, scheme: false, phase }).total;
  expect(r(30, "1")).toBe(100); // 30 × 2.40 = 72 → ₹100 minimum
  expect(r(50, "1")).toBe(120); // 50 × 2.40 = 120, above the minimum
  expect(r(50, "3")).toBe(200);
});
