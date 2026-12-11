import { expect, test } from "vitest";
import { addDays, daysBetween } from "../src/engine/dates";
import { detectJump, hoursLess, lineFor, project, type Cycle } from "../src/engine/projection";

const cyc = (readings: [string, number][]): Cycle => ({
  startDate: "2026-10-01",
  startReading: 10000,
  expectedEndDate: "2026-11-30",
  readings: readings.map(([date, kwh]) => ({ date, kwh })),
});

test("two readings: straight average → 558 projected, line 500, budget 6.4/day", () => {
  const p = project(cyc([["2026-10-21", 10200], ["2026-11-10", 10372]]))!;
  expect(p).toMatchObject({ unitsSoFar: 372, daysElapsed: 40, daysLeft: 20, projected: 558, status: "ok" });
  expect(lineFor(p, [500, 600, 700, 800, 1000])).toEqual({ target: 500, budgetPerDay: 6.4, savePerDay: 2.9 });
});

test("three readings: half average, half last week → 585", () => {
  expect(project(cyc([["2026-10-21", 10200], ["2026-11-04", 10300], ["2026-11-10", 10372]]))!.projected).toBe(585);
});

test("already over 500: next line that still matters is 600", () => {
  const p = { unitsSoFar: 520, daysElapsed: 45, daysLeft: 15, perDay: 8, projected: 640, status: "ok" as const };
  expect(lineFor(p, [500, 600, 700, 800, 1000])!.target).toBe(600);
});

test("no line when the projection stays under every line", () => {
  expect(lineFor(project(cyc([["2026-10-21", 10100]]))!, [500, 600])).toBeNull();
});

test("returns null projection when less than one day has passed", () => {
  expect(project(cyc([["2026-10-01", 10010]]))).toBeNull();
  expect(project(cyc([]))).toBeNull();
});

test("daysLeft is never negative and status is readerDue", () => {
  const p = project(cyc([["2026-12-05", 10600]]))!;
  expect([p.daysLeft, p.status]).toEqual([0, "readerDue"]);
  expect(lineFor(p, [500])).toBeNull();
});

test("projected units are whole numbers", () => {
  expect(Number.isInteger(project(cyc([["2026-10-08", 10070.4]]))!.projected)).toBe(true);
});

test("jump: 15/day after ~8.8/day is flagged; 12/day is not", () => {
  expect(detectJump(cyc([["2026-10-21", 10200], ["2026-11-04", 10300], ["2026-11-10", 10390]])))
    .toMatchObject({ to: 15, sinceDate: "2026-11-04" });
  expect(detectJump(cyc([["2026-10-21", 10200], ["2026-11-04", 10300], ["2026-11-10", 10372]]))).toBeNull();
  expect(detectJump(cyc([["2026-10-21", 10200]]))).toBeNull();
});

test("hoursLess: 2.9 units/day of a 1300 W AC ≈ 2.2 h", () => {
  expect(hoursLess(2.9, 1300)).toBeCloseTo(2.23, 2);
});

test("daysBetween/addDays across month ends", () => {
  expect(daysBetween("2026-10-01", "2026-11-30")).toBe(60);
  expect(addDays("2026-12-31", 60)).toBe("2027-03-01");
  expect(addDays("2028-02-28", 1)).toBe("2028-02-29");
});
