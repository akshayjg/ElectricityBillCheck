import { expect, test } from "vitest";
import { computeGeneric } from "../../src/engine/generic";
import { HP } from "../../src/tariff/states/HP";

// Hand-worked from HPERC Tariff Order FY 2026-27 (25.03.2026), Part-II Schedule DS pp. 495–497:
// Other Consumers 0–125 @ ₹5.44, 126+ @ ₹5.89 (telescopic), fixed ₹85/connection/month.
const at = (units: number, more: { billDate?: string; months?: 1 | 2 } = {}) =>
  computeGeneric(HP, { billDate: "2026-12-11", units, months: 1, connectedLoadW: 2000, scheme: false, ...more });

test("zero units pays only the ₹85 fixed charge", () => {
  expect(at(0)).toMatchObject({ provisional: false, energy: 0, fixed: 85, total: 85 });
});
test("125 units: 125 × 5.44 = 680 + 85 = 765", () => {
  expect(at(125)).toMatchObject({ energy: 680, fixed: 85, total: 765 });
});
test("126 units: 680 + 1 × 5.89 = 685.89 + 85 = 770.89", () => {
  expect(at(126)).toMatchObject({ energy: 685.89, total: 770.89 });
});
test("300 / 301 units (Table 274's 126–300 and 301+ rows are both 5.89)", () => {
  // 680 + 175 × 5.89 = 680 + 1030.75 = 1710.75; +85
  expect(at(300)).toMatchObject({ energy: 1710.75, total: 1795.75 });
  // 680 + 176 × 5.89 = 680 + 1036.64 = 1716.64; +85
  expect(at(301)).toMatchObject({ energy: 1716.64, total: 1801.64 });
});
test("two-month bill doubles the 125-unit slab and the fixed charge", () => {
  // 250 × 5.44 = 1360 + 10 × 5.89 = 58.90 → 1418.90; fixed 2 × 85 = 170
  expect(at(260, { months: 2 })).toMatchObject({ energy: 1418.9, fixed: 170, total: 1588.9 });
});
test("order covers FY 2026-27 only; later dates provisional, earlier unknown", () => {
  expect(at(100, { billDate: "2027-05-01" }).provisional).toBe(true);
  expect(() => at(100, { billDate: "2026-03-31" })).toThrow(/no tariff/i);
});
