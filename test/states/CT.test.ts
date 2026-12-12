import { expect, test } from "vitest";
import { computeGeneric } from "../../src/engine/generic";
import { CT } from "../../src/tariff/states/CT";

// Hand-worked from CSERC tariff schedules, LV-1 Domestic §1.1.1 (pp.1–2).
// FY 2026-27 (from 01.07.2026): 0-100 4.40 | 101-200 4.50 | 201-400 6.00 | 401-600 7.00 | >600 8.80; ₹20/kW up to 5 kW.
// FY 2025-26 (01.07.2025–30.06.2026): 4.10 | 4.20 | 5.60 | 6.60 | 8.30.
const at = (units: number, more: { billDate?: string; connectedLoadW?: number } = {}) =>
  computeGeneric(CT, { billDate: "2026-08-10", units, months: 1, connectedLoadW: 1000, scheme: false, ...more });

test("100 / 101 units: 100×4.40 = 440; +4.50 = 444.50; fixed ₹20", () => {
  expect(at(100)).toMatchObject({ energy: 440, fixed: 20, total: 460 });
  expect(at(101)).toMatchObject({ energy: 444.5, total: 464.5 });
});
test("schedule's own example, 150 units: 440 + 50×4.50 = 665", () => {
  expect(at(150)).toMatchObject({ energy: 665, total: 685 });
});
test("200 / 201 units: 440 + 100×4.50 = 890; +6.00 = 896", () => {
  expect(at(200)).toMatchObject({ energy: 890, total: 910 });
  expect(at(201)).toMatchObject({ energy: 896, total: 916 });
});
test("400 / 401 and 600 / 601 units: 890 + 1200 = 2090; +7 = 2097; 2090 + 1400 = 3490; +8.80 = 3498.80", () => {
  expect(at(400)).toMatchObject({ energy: 2090, total: 2110 });
  expect(at(401)).toMatchObject({ energy: 2097, total: 2117 });
  expect(at(600)).toMatchObject({ energy: 3490, total: 3510 });
  expect(at(601)).toMatchObject({ energy: 3498.8, total: 3518.8 });
});
test("sanctioned load in fraction rounded up (§1.1.10(2)): 3.2 kW → 4 kW → ₹80", () => {
  expect(at(150, { connectedLoadW: 3200 }).fixed).toBe(80);
});
test("FY 2025-26 rates until 30.06.2026: 150 units = 410 + 50×4.20 = 620 + ₹20", () => {
  expect(at(150, { billDate: "2026-05-10" })).toMatchObject({ provisional: false, energy: 620, total: 640 });
  expect(at(101, { billDate: "2026-06-30" }).energy).toBe(414.2);
});
test("periods: today not provisional; after March 2027 provisional; none before July 2025", () => {
  expect(at(150, { billDate: "2026-12-11" }).provisional).toBe(false);
  expect(at(150, { billDate: "2027-04-10" }).provisional).toBe(true);
  expect(() => at(150, { billDate: "2025-06-15" })).toThrow(/no tariff/i);
});

test("fixed charge is telescopic by sanctioned load: the schedule's own 7 kW example (note iii)", () => {
  // 5 kW × ₹20 + 2 kW × ₹30 = ₹160 (FY 2026-27); above 10 kW ₹50 (FY 2025-26: ₹40)
  const r = (connectedLoadW: number, billDate = "2026-08-01") => computeGeneric(CT, { billDate, units: 100, months: 1, connectedLoadW, scheme: false }).fixed;
  expect(r(7000)).toBe(160);
  expect(r(12000)).toBe(5 * 20 + 5 * 30 + 2 * 50);
  expect(r(12000, "2025-08-01")).toBe(5 * 20 + 5 * 30 + 2 * 40);
});
