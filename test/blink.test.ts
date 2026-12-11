import { expect, test } from "vitest";
import { alwaysOnEstimate, applianceWatts, slowLoadCeiling, wattsFromTaps } from "../src/engine/blink";

test("5 taps 7.5 s apart on a 3200 meter = 150 W", () => {
  expect(wattsFromTaps([0, 7500, 15000, 22500, 30000], 3200)).toEqual({ status: "ok", watts: 150 });
});

test("needs at least 4 intervals and 30 seconds", () => {
  expect(wattsFromTaps([0, 10000, 20000, 30000], 3200).status).toBe("needMore");
  expect(wattsFromTaps([0, 4000, 8000, 12000, 16000, 20000], 3200).status).toBe("needMore");
  expect(wattsFromTaps([], 3200).status).toBe("needMore");
});

test("no flash for 60 s on a 3200 meter means under ~19 W", () => {
  expect(slowLoadCeiling(3200, 60)).toBeCloseTo(18.75);
});

test("appliance = on − off, never negative", () => {
  expect(applianceWatts(120, 1420)).toBe(1300);
  expect(applianceWatts(200, 150)).toBe(0);
});

test("always-on adds the fridge back and flags above 150 W", () => {
  expect(alwaysOnEstimate(60)).toEqual({ watts: 115, high: false });
  expect(alwaysOnEstimate(120)).toEqual({ watts: 175, high: true });
});
