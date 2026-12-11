import { expect, test } from "vitest";
import { APPLIANCE_DEFAULTS, DRAINS, orderDrains } from "../src/content/drains";

test("all eleven cards exist with both languages filled", () => {
  expect(DRAINS.map((d) => d.id)).toEqual(["inverter", "pump", "fridge", "geyser", "leakage", "standby", "fans", "lights", "ac", "outdoor", "daytime"]);
  for (const d of DRAINS) for (const f of ["name", "why", "check", "fix"] as const) {
    expect(d[f].ml.trim()).not.toBe("");
    expect(d[f].en.trim()).not.toBe("");
  }
});

test("checks never send people into the board or wiring", () => {
  for (const d of DRAINS) expect(d.check.en).not.toMatch(/open (the )?(board|panel|db)|touch (the )?wir|remove (the )?cover/i);
});

test("leakage needs an electrician", () => {
  expect(DRAINS.find((d) => d.id === "leakage")!.needsElectrician).toBe(true);
});

test("nothing is marked reviewed before the electrician review", () => {
  expect(DRAINS.every((d) => !d.reviewed)).toBe(true);
});

test("the KSEB time-of-day card only shows for KSEB", () => {
  expect(DRAINS.find((d) => d.id === "daytime")!.onlyBoard).toBe("kseb");
});

test("always-on causes come first when the always-on test was high", () => {
  const ids = orderDrains(DRAINS, true).map((d) => d.id);
  const isAlwaysOn = (id: string) => DRAINS.find((d) => d.id === id)!.alwaysOn;
  const firstOther = ids.findIndex((id) => !isAlwaysOn(id));
  expect(firstOther).toBeGreaterThan(0);
  expect(ids.slice(firstOther).every((id) => !isAlwaysOn(id))).toBe(true);
});

test("otherwise cards are ordered by the most they can waste", () => {
  const max = orderDrains(DRAINS, false).map((d) => d.unitsPerDay[1]);
  expect(max).toEqual([...max].sort((a, b) => b - a));
});

test("appliance defaults include a 1.5-ton AC at 1300 W", () => {
  expect(APPLIANCE_DEFAULTS.find((a) => a.id === "ac15")!.watts).toBe(1300);
});
