import { expect, test } from "vitest";
import { computeGeneric } from "../../src/engine/generic";
import { UT } from "../../src/tariff/states/UT";

// Hand-worked from UERC UPCL Tariff Order FY 2026-27 (30.03.2026), Annexure 1 RTS-1 §2 (p. 365):
// 0–100 @ 3.65, 101–200 @ 5.25, 201–400 @ 7.15, >400 @ 7.80 (telescopic); fixed ₹85/kW/month (1–4 kW).
const at = (units: number, more: { billDate?: string; months?: 1 | 2; connectedLoadW?: number } = {}) =>
  computeGeneric(UT, { billDate: "2026-12-11", units, months: 1, connectedLoadW: 2000, scheme: false, ...more });

test("100 / 101 units: 100 × 3.65 = 365; +1 × 5.25; fixed 2 kW × 85 = 170", () => {
  expect(at(100)).toMatchObject({ provisional: false, energy: 365, fixed: 170, total: 535 });
  expect(at(101)).toMatchObject({ energy: 370.25, total: 540 }); // 540.25 rounded to the rupee (§15(ii))
});
test("200 / 201 units: 365 + 100 × 5.25 = 890; +1 × 7.15", () => {
  expect(at(200)).toMatchObject({ energy: 890, total: 1060 });
  expect(at(201)).toMatchObject({ energy: 897.15, total: 1067 }); // 1067.15 rounded
});
test("400 / 401 units: 890 + 200 × 7.15 = 2320; +1 × 7.80", () => {
  expect(at(400)).toMatchObject({ energy: 2320, total: 2490 });
  expect(at(401)).toMatchObject({ energy: 2327.8, total: 2498 }); // 2497.80 rounded
});
test("fractional load rounds up to the next kW (General Conditions §15): 1.5 kW → 2 kW → ₹170", () => {
  expect(at(150, { connectedLoadW: 1500 }).fixed).toBe(170);
});
test("two-month bill (hill divisions, §7.1.51): slabs and fixed charge doubled", () => {
  // 200 × 3.65 = 730 + 100 × 5.25 = 525 → 1255; fixed 2 kW × 85 × 2 = 340
  expect(at(300, { months: 2 })).toMatchObject({ energy: 1255, fixed: 340, total: 1595 });
});
test("FY 2026-27 order only; later dates provisional, earlier unknown", () => {
  expect(at(150, { billDate: "2027-06-01" }).provisional).toBe(true);
  expect(() => at(150, { billDate: "2026-03-15" })).toThrow(/no tariff/i);
});

test("fixed rate depends on sanctioned load: ₹75/kW up to 1 kW, ₹85 to 4 kW, ₹100 above (RTS-1 §2)", () => {
  expect(at(100, { connectedLoadW: 1000 }).fixed).toBe(75);
  expect(at(100, { connectedLoadW: 4000 }).fixed).toBe(340);
  expect(at(100, { connectedLoadW: 4500 }).fixed).toBe(500); // 5 kW × 100
});
