import { expect, test } from "vitest";
import { computeGeneric } from "../../src/engine/generic";
import { MH } from "../../src/tariff/states/MH";

// Hand-worked from MERC review order Case 75 of 2025 (25.03.2026), Annexure II p. 95 (FY 2026-27):
// EC + wheeling = 3.96+1.60 = 5.56 (0–100), 10.80+1.60 = 12.40 (101–300), 15.03+1.60 = 16.63 (301–500),
// 17.53+1.60 = 19.13 (>500) ₹/unit telescopic; fixed ₹130/connection/month.
const at = (units: number, more: { billDate?: string; months?: 1 | 2 } = {}) =>
  computeGeneric(MH, { billDate: "2026-12-11", units, months: 1, connectedLoadW: 3000, scheme: false, ...more });

test("100 / 101 units", () => {
  // 100×5.56 = 556; +130 fixed
  expect(at(100)).toMatchObject({ energy: 556, fixed: 130, total: 686, provisional: false });
  // 556 + 1×12.40
  expect(at(101)).toMatchObject({ energy: 568.4, total: 698.4 });
});

test("300 / 301 units", () => {
  // 556 + 200×12.40 = 3036
  expect(at(300)).toMatchObject({ energy: 3036, total: 3166 });
  // 3036 + 16.63
  expect(at(301)).toMatchObject({ energy: 3052.63, total: 3182.63 });
});

test("500 / 501 units", () => {
  // 3036 + 200×16.63 = 6362
  expect(at(500)).toMatchObject({ energy: 6362, total: 6492 });
  // 6362 + 19.13
  expect(at(501)).toMatchObject({ energy: 6381.13, total: 6511.13 });
});

test("FY 2025-26 (from 1 July 2025, p. 94): 5.75 / 12.57, fixed 130", () => {
  // 100×5.75 + 50×12.57 = 575 + 628.5 = 1203.5
  expect(at(150, { billDate: "2025-08-10" })).toMatchObject({ energy: 1203.5, total: 1333.5 });
});

test("two-month bill doubles slabs and fixed charge", () => {
  // 200×5.56 + 50×12.40 = 1112 + 620 = 1732; fixed 2×130
  expect(at(250, { months: 2 })).toMatchObject({ energy: 1732, fixed: 260, total: 1992 });
});

test("dates: before July 2025 unknown, after March 2027 provisional", () => {
  expect(() => at(100, { billDate: "2025-06-15" })).toThrow(/no tariff/i);
  expect(at(100, { billDate: "2027-04-15" }).provisional).toBe(true);
});
