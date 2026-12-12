import { expect, test } from "vitest";
import { computeGeneric } from "../../src/engine/generic";
import { TN } from "../../src/tariff/states/TN";

// Hand-worked from TNERC Order No.4 of 2026 pp.7–9 ("Payable by consumer") and Order No.5 of 2026 pp.2–3.
// Two-month bills: monthly limits 50/100/250 become 100/200/500.
const at = (units: number, billDate = "2026-12-11", months: 1 | 2 = 2) =>
  computeGeneric(TN, { billDate, units, months, connectedLoadW: 2000, scheme: false });
const before = "2026-04-15"; // before G.O.(Ms) No.50 (10-05-2026)

test("before 10-05-2026: 100 units free; 101 moves to group (b), 101–200 at 2.35", () => {
  expect(at(100, before).total).toBe(0);
  expect(at(101, before).total).toBe(2.35); // 1 × 2.35
  expect(at(200, before).total).toBe(235); // 100 × 2.35
});

test("before 10-05-2026: 201 moves to group (c): 0 / 2.35 / 4.70", () => {
  expect(at(201, before).total).toBe(239.7); // 235 + 1 × 4.70
  expect(at(500, before).total).toBe(1805); // 235 + 200 × 4.70 + 100 × 6.30 = 235 + 940 + 630
});

test("from 10-05-2026: 200 units free when the bill is ≤500 units", () => {
  expect(at(200).total).toBe(0);
  expect(at(201).total).toBe(4.7); // 1 × 4.70
  expect(at(500)).toMatchObject({ energy: 1570, fixed: 0, total: 1570 }); // 200 × 4.70 + 100 × 6.30
});

test("501 units: group (d), only 100 free, 101–400 at 4.70", () => {
  // 300 × 4.70 + 100 × 6.30 + 1 × 8.40 = 1410 + 630 + 8.40
  expect(at(501).total).toBe(2048.4);
  expect(at(501, before).total).toBe(2048.4); // (d) unchanged by Order 5
});

test("1200 units every slab of group (d)", () => {
  // 1410 + 630 + 100 × 8.40 + 200 × 9.45 + 200 × 10.50 + 200 × 11.55 = 1410 + 630 + 840 + 1890 + 2100 + 2310
  expect(at(1200).total).toBe(9180);
});

test("monthly bill uses the monthly limits", () => {
  expect(at(250, "2026-12-11", 1).total).toBe(785); // 100 free, 100 × 4.70 + 50 × 6.30
  expect(at(251, "2026-12-11", 1).total).toBe(1028.4); // 50 free, 150 × 4.70 + 50 × 6.30 + 1 × 8.40 = 705 + 315 + 8.40
});

test("periods: provisional after March 2027, unknown before July 2025", () => {
  expect(at(300, "2027-05-01").provisional).toBe(true);
  expect(() => at(300, "2025-06-30")).toThrow(/no tariff/i);
});
