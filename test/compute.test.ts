import { describe, expect, test } from "vitest";
import { annexureBpl, annexureF } from "./annexure";
import { computeBill, energyCharge, fixedCharge, tariffFor, tariffForEstimate } from "../src/engine/compute";

const OLD = tariffFor("2025-03-01");
const REV = tariffFor("2025-06-01");

describe("KSEB ready reckoner (Annexure-F), every two-month unit count", () => {
  const rows = annexureF();

  test("table parsed completely: 1..1050 units", () => {
    expect(rows.length).toBe(1050);
    expect(rows.map((r) => r.units)).toEqual(Array.from({ length: 1050 }, (_, i) => i + 1));
  });

  test("revised rates (01.04.2025) match every row to the paisa", () => {
    const wrong = rows.filter((r) => energyCharge(REV, r.units, 2) !== r.rev);
    expect(wrong.slice(0, 5)).toEqual([]);
  });

  test("pre-revised rates (05.12.2024) match every row to the paisa", () => {
    const wrong = rows.filter((r) => energyCharge(OLD, r.units, 2) !== r.old);
    expect(wrong.slice(0, 5)).toEqual([]);
  });
});

test("monthly bill: 250 units is telescopic, 251 is one flat rate on every unit", () => {
  expect(energyCharge(REV, 250, 1)).toBe(1432.5);
  expect(energyCharge(REV, 251, 1)).toBe(251 * 6.75);
});

describe("fixed charge (circular p.8 Table-3, two-month, revised column)", () => {
  // [units, single phase, three phase]
  const table: [number, number, number][] = [
    [100, 100, 260], [101, 170, 350], [200, 170, 350], [300, 210, 410], [400, 280, 430],
    [500, 320, 470], [600, 440, 480], [700, 480, 500], [800, 520, 520], [1000, 570, 570], [1001, 620, 620],
  ];
  test.each(table)("%i units → 1-ph ₹%i, 3-ph ₹%i", (units, one, three) => {
    expect(fixedCharge(REV, units, 2, "1")).toBe(one);
    expect(fixedCharge(REV, units, 2, "3")).toBe(three);
  });
});

test("BPL (load ≤1000 W) up to 100 two-month units: ₹1.50/unit, no fixed charge (Annexure-D/E)", () => {
  const rows = annexureBpl();
  expect(rows.length).toBe(100);
  for (const r of rows) {
    const bill = computeBill({ billDate: "2025-06-10", months: 2, units: r.units, phase: "1", connectedLoadW: 900, bpl: true });
    expect([r.units, bill.energy, bill.fixed]).toEqual([r.units, r.amount, 0]);
  }
});

test("BPL above 100 two-month units is billed at normal rates", () => {
  const bill = computeBill({ billDate: "2025-06-10", months: 2, units: 101, phase: "1", connectedLoadW: 900, bpl: true });
  expect(bill.energy).toBe(339.25);
  expect(bill.mode).toBe("telescopic");
});

test("load ≤500 W and ≤30 units a month is free (NPG)", () => {
  const bill = computeBill({ billDate: "2025-06-10", months: 2, units: 60, phase: "1", connectedLoadW: 400 });
  expect([bill.energy, bill.fixed, bill.duty]).toEqual([0, 0, 0]);
});

test("the slab jump: 500 → 501 two-month units, single phase (plan §2.4)", () => {
  const at = (units: number) => computeBill({ billDate: "2026-11-20", months: 2, units, phase: "1", connectedLoadW: 3000 });
  const a = at(500), b = at(501);
  expect([a.energy, a.fixed, a.duty, a.total]).toEqual([2865, 320, 286.5, 3471.5]);
  expect([b.energy, b.fixed, b.duty, b.total]).toEqual([3381.75, 440, 338.18, 4159.93]);
  expect(a.mode).toBe("telescopic");
  expect(b).toMatchObject({ mode: "flat", flatRate: 6.75, telescopicLimit: 500 });
});

test("time-of-day bill: slab rate from total units, then 90% day / 125% peak / 100% off-peak", () => {
  const bill = computeBill({
    billDate: "2026-11-20", months: 1, units: 300, phase: "1", connectedLoadW: 5000,
    tod: { day: 100, peak: 100, offPeak: 100 },
  });
  expect(bill.energy).toBe(6.75 * (90 + 125 + 100));
});

test("picks the tariff by bill date", () => {
  expect(tariffFor("2025-03-31").effectiveFrom).toBe("2024-12-05");
  expect(tariffFor("2025-04-01").effectiveFrom).toBe("2025-04-01");
  expect(tariffFor("2027-03-31").effectiveFrom).toBe("2025-04-01");
  expect(() => tariffFor("2027-04-01")).toThrow(/no tariff/i);
  expect(() => tariffFor("2024-12-04")).toThrow(/no tariff/i);
});

test("cancer/disability concession is reported as not checkable yet", () => {
  expect(() =>
    computeBill({ billDate: "2026-11-20", months: 2, units: 150, phase: "1", connectedLoadW: 1500, bpl: true, cancerOrDisability: true }),
  ).toThrow(/not supported/i);
});

test("after the last known tariff, estimates use the latest rates marked provisional", () => {
  expect(tariffForEstimate("2027-05-01")).toMatchObject({ provisional: true, tariff: { effectiveFrom: "2025-04-01" } });
  expect(tariffForEstimate("2026-12-11").provisional).toBe(false);
  expect(() => tariffForEstimate("2024-12-04")).toThrow(/no tariff/i);
  const b = computeBill({ billDate: "2027-05-01", months: 2, units: 500, phase: "1", connectedLoadW: 3000 });
  expect([b.total, b.provisional]).toEqual([3471.5, true]);
});
