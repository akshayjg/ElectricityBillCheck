import { expect, test } from "vitest";
import { computeGeneric } from "../../src/engine/generic";
import { PB } from "../../src/tariff/states/PB";

// Hand-worked from PSERC Tariff Order FY 2026-27 for PSPCL: Annexure II SVI.3 (p.262), Annexure I GC 7 & 9(b)
// (pp.243–244), Ch. 6 p.232 (GoP free-power memo). Fixed = rate × 80% of sanctioned load.
const at = (units: number, more: { billDate?: string; months?: 1 | 2; connectedLoadW?: number; scheme?: boolean } = {}) =>
  computeGeneric(PB, { billDate: "2026-08-10", units, months: 2, connectedLoadW: 3000, scheme: false, ...more });

test("two-month bill: 600 units all at 4.25; 3 kW fixed = 56 × 3 × 2", () => {
  // 600 × 4.25 = 2550; 56 × 3 = 168/month × 2 = 336
  expect(at(600)).toMatchObject({ energy: 2550, fixed: 336, total: 2886 });
});
test("two-month bill: unit 601 is at 7.05", () => {
  // 2550 + 7.05 = 2557.05; + 336
  expect(at(601)).toMatchObject({ energy: 2557.05, fixed: 336, total: 2893.05 });
});
test("monthly bill: 300 / 301 units", () => {
  // 300 × 4.25 = 1275 + 168; 301 → 1275 + 7.05 = 1282.05 + 168
  expect(at(300, { months: 1 })).toMatchObject({ energy: 1275, fixed: 168, total: 1443 });
  expect(at(301, { months: 1 })).toMatchObject({ energy: 1282.05, total: 1450.05 });
});
test("fixed charge by load band: ≤2 kW ₹50, >7–20 kW ₹100, on 80% of load", () => {
  // 1.5 kW: 50 × 0.8 = 40 × 1.5 = 60/month; 10 kW: 100 × 0.8 = 80 × 10 = 800/month
  expect(at(100, { months: 1, connectedLoadW: 1500 }).fixed).toBe(60);
  expect(at(100, { months: 1, connectedLoadW: 10000 }).fixed).toBe(800);
});
test("free power: zero bill up to 600 units bi-monthly; at 601 the whole bill is payable", () => {
  expect(at(600, { scheme: true }).total).toBe(0);
  expect(at(601, { scheme: true }).total).toBe(2893.05);
  expect(at(301, { months: 1, scheme: true }).total).toBe(1450.05);
});
test("period: FY 2026-27 only; later dates provisional, earlier unknown", () => {
  expect(at(600, { billDate: "2027-05-01" }).provisional).toBe(true);
  expect(() => at(600, { billDate: "2026-03-15" })).toThrow(/no tariff/i);
});

test("first-300 rate depends on load: ₹3.85 up to 2 kW, ₹4.25 to 7 kW, ₹5.00 to 20 kW (SVI.3.1–3.3)", () => {
  const e = (units: number, connectedLoadW: number) =>
    computeGeneric(PB, { billDate: "2026-08-01", units, months: 1, connectedLoadW, scheme: false }).energy;
  expect(e(100, 1500)).toBe(385);
  expect(e(100, 5000)).toBe(425);
  expect(e(100, 10000)).toBe(500);
  expect(e(301, 10000)).toBe(300 * 5 + 7.05); // telescopic: above 300 at ₹7.05
});
