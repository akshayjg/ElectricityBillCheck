import { expect, test } from "vitest";
import { computeGeneric } from "../../src/engine/generic";
import { DL } from "../../src/tariff/states/DL";

// Hand-worked from DERC Tariff Order FY 2021-22 Tariff Schedule (pp.348–350): domestic slabs, fixed charges by
// sanctioned load, and the 8% + 7% surcharges on fixed + energy (note 7). Surcharge rounded to the paisa.
const at = (units: number, more: { billDate?: string; connectedLoadW?: number } = {}) =>
  computeGeneric(DL, { billDate: "2025-06-10", units, months: 1, connectedLoadW: 1000, scheme: false, ...more });

test("200 units, 1 kW: 200 × 3.00 + ₹20 fixed + 15%", () => {
  // 600 + 20 = 620; 15% = 93
  expect(at(200)).toMatchObject({ energy: 600, fixed: 20, surcharge: 93, total: 713 });
});
test("201 units: unit 201 at 4.50", () => {
  // 604.5 + 20 = 624.5; 15% = 93.675 → 93.68
  expect(at(201)).toMatchObject({ energy: 604.5, surcharge: 93.68, total: 718.18 });
});
test("400 / 401 units at 3 kW (₹50/kW band)", () => {
  // 600 + 200 × 4.5 = 1500; fixed 150; 15% of 1650 = 247.5
  expect(at(400, { connectedLoadW: 3000 })).toMatchObject({ energy: 1500, fixed: 150, surcharge: 247.5, total: 1897.5 });
  // 1506.5 + 150 = 1656.5; 15% = 248.475 → 248.48
  expect(at(401, { connectedLoadW: 3000 })).toMatchObject({ energy: 1506.5, surcharge: 248.48, total: 1904.98 });
});
test("800 / 801 and 1200 / 1201 units", () => {
  // 1500 + 400 × 6.5 = 4100; 5 kW × 50 = 250; 15% of 4350 = 652.5
  expect(at(800, { connectedLoadW: 5000 })).toMatchObject({ energy: 4100, fixed: 250, total: 5002.5 });
  // 4107; 6 kW is in the ₹100/kW band → 600; 15% of 4707 = 706.05
  expect(at(801, { connectedLoadW: 6000 })).toMatchObject({ energy: 4107, fixed: 600, surcharge: 706.05, total: 5413.05 });
  // 4100 + 400 × 7 = 6900; 1201 → + 8
  expect(at(1200).energy).toBe(6900);
  expect(at(1201).energy).toBe(6908);
});
test("tariff confirmed to 31.12.2025; later bills provisional; before Oct 2021 unknown", () => {
  expect(at(200, { billDate: "2026-12-11" })).toMatchObject({ provisional: true, total: 713 });
  expect(() => at(200, { billDate: "2021-09-01" })).toThrow(/no tariff/i);
});

test("Delhi subsidy: whole bill free up to 200 units; up to ₹800 off for 201–400; nothing above 400", () => {
  const r = (units: number, scheme: boolean) =>
    computeGeneric(DL, { billDate: "2025-08-01", units, months: 1, connectedLoadW: 2000, scheme });
  expect(r(200, true).total).toBe(0);
  expect(r(300, true).total).toBe(Math.max(0, r(300, false).total - 800));
  expect(r(401, true).total).toBe(r(401, false).total);
});
