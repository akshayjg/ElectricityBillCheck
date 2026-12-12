import { expect, test } from "vitest";
import { computeGeneric } from "../../src/engine/generic";
import { HR } from "../../src/tariff/states/HR";

// Hand-worked from UHBVN Sales Circular U-03/2026 p.18 (HERC order 25.03.2026), Domestic Supply Categories I & II.
const at = (units: number, more: { billDate?: string; months?: 1 | 2; connectedLoadW?: number } = {}) =>
  computeGeneric(HR, { billDate: "2026-08-10", units, months: 1, connectedLoadW: 3000, scheme: false, ...more });

test("Category I (load ≤2 kW) up to 100 units: 50 × 2.20 + 50 × 2.70, no fixed charge", () => {
  expect(at(100, { connectedLoadW: 2000 })).toMatchObject({ energy: 245, fixed: 0, total: 245 });
});
test("101 units moves the whole bill to Category II", () => {
  // 101 × 2.95 = 297.95
  expect(at(101)).toMatchObject({ energy: 297.95, fixed: 0, total: 297.95 });
});
test("300 / 301 units: fixed charge ₹50/kW starts above 300", () => {
  // 150 × 2.95 + 150 × 5.25 = 442.5 + 787.5 = 1230
  expect(at(300)).toMatchObject({ energy: 1230, fixed: 0, total: 1230 });
  // + 6.45; fixed 50 × 3 kW = 150
  expect(at(301)).toMatchObject({ energy: 1236.45, fixed: 150, total: 1386.45 });
});
test("500 / 501 units", () => {
  // 1230 + 200 × 6.45 = 2520; 501 → + 7.10
  expect(at(500).energy).toBe(2520);
  expect(at(501)).toMatchObject({ energy: 2527.1, total: 2677.1 });
});
test("two-month bill doubles limits: 200 in Category I, 201 in Category II", () => {
  // 100 × 2.20 + 100 × 2.70 = 490; 201 × 2.95 = 592.95
  expect(at(200, { months: 2, connectedLoadW: 2000 })).toMatchObject({ energy: 490, total: 490 });
  expect(at(201, { months: 2 })).toMatchObject({ energy: 592.95, total: 592.95 });
  // 602 units over two months: 300×2.95 + 300×5.25 + 2×6.45 = 885 + 1575 + 12.9 = 2472.9; fixed 150 × 2
  expect(at(602, { months: 2 })).toMatchObject({ energy: 2472.9, fixed: 300, total: 2772.9 });
});
test("FY 2025-26 has the same rates; before April 2025 unknown; after March 2027 provisional", () => {
  expect(at(100, { billDate: "2025-06-01", connectedLoadW: 2000 })).toMatchObject({ provisional: false, total: 245 });
  expect(() => at(100, { billDate: "2025-03-15" })).toThrow(/no tariff/i);
  expect(at(100, { billDate: "2027-04-15" }).provisional).toBe(true);
});

test("load decides the category: Category I only up to 2 kW; Category III above 5 kW with ₹75/kW", () => {
  const r = (units: number, connectedLoadW: number) =>
    computeGeneric(HR, { billDate: "2026-08-01", units, months: 1, connectedLoadW, scheme: false });
  expect(r(100, 2000).energy).toBe(50 * 2.2 + 50 * 2.7); // Category I
  expect(r(100, 3000).energy).toBe(100 * 2.95); // Category II
  expect(r(100, 6000)).toMatchObject({ energy: 650, fixed: 450 }); // Category III: 100 × 6.50; 6 kW × 75
});
