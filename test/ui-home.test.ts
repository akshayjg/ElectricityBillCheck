// @vitest-environment happy-dom
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { load } from "../src/store";
import { mount } from "../src/ui/main";
import { click, fill, seeded, storeWith } from "./helpers";
import type { Store } from "../src/store";

afterEach(() => { vi.useRealTimers(); });
beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  // inside the fixture cycle (2026-10-01 → 2026-11-30)
  vi.setSystemTime(new Date("2026-11-26T10:00:00"));
  location.hash = "#/home";
  vi.restoreAllMocks();
});

function renderHome(s: Store, storage = seeded(s)) {
  const root = document.createElement("div");
  mount(root, storage);
  return { root, storage, text: root.textContent ?? "" };
}

test("shows projection, rupee estimate and the 6.4/day budget", () => {
  const { text } = renderHome(storeWith([["2026-10-21", 10200], ["2026-11-10", 10372]]));
  expect(text).toContain("558");
  expect(text).toContain("6.4");
  expect(text).toContain("₹1,112");
  expect(text).toContain("₹4,583");
});

test("units-only board shows no rupees", () => {
  const { text } = renderHome(storeWith([["2026-10-21", 10200], ["2026-11-10", 10372]], "other"));
  expect(text).toContain("558");
  expect(text).not.toContain("₹");
});

test("reader due offers a new cycle", () => {
  expect(renderHome(storeWith([["2026-12-05", 10600]])).text).toContain("new bill");
});

test("a jump shows the alert with the daily figures", () => {
  const { text } = renderHome(storeWith([["2026-10-21", 10200], ["2026-11-04", 10300], ["2026-11-10", 10390]]));
  expect(text).toContain("8.8");
  expect(text).toContain("15");
});

test("adding a reading saves it; a lower one shows an error", () => {
  const { root, storage } = renderHome(storeWith([["2026-10-21", 10200]]));
  fill(root, { kwh: "10,250", rdate: "2026-10-25" });
  click(root, "[data-action=add-reading]");
  expect(load(storage).cycles[0].readings.at(-1)).toEqual({ date: "2026-10-25", kwh: 10250 });
  fill(root, { kwh: "9000", rdate: "2026-10-26" });
  click(root, "[data-action=add-reading]");
  expect(root.querySelector("[role=alert]")!.textContent).not.toBe("");
});

test("a big jump asks first and adds only when confirmed", () => {
  const { root, storage } = renderHome(storeWith([["2026-10-21", 10200]]));
  vi.spyOn(window, "confirm").mockReturnValueOnce(false);
  fill(root, { kwh: "10400", rdate: "2026-10-22" });
  click(root, "[data-action=add-reading]");
  expect(load(storage).cycles[0].readings).toHaveLength(1);
  vi.spyOn(window, "confirm").mockReturnValueOnce(true);
  fill(root, { kwh: "10400", rdate: "2026-10-22" });
  click(root, "[data-action=add-reading]");
  expect(load(storage).cycles[0].readings).toHaveLength(2);
});

test("units-only state with its own limit gets the line and daily budget, still no rupees", () => {
  const s = storeWith([["2026-10-21", 10200], ["2026-11-10", 10372]], "other");
  s.setup = { ...s.setup!, state: "TG", lineMonthly: 250 }; // two-month bill → 500
  const { text } = renderHome(s);
  expect(text).toContain("500");
  expect(text).toContain("6.4");
  expect(text).not.toContain("₹");
});

test("a new bill can be entered any time, not only when the reader is late", () => {
  const { root, storage } = renderHome(storeWith([["2026-10-21", 10200], ["2026-11-10", 10372]]));
  click(root, "[data-action=open-new-bill]");
  fill(root, { newStart: "10400", newStartDate: "2026-11-25" });
  click(root, "[data-action=new-cycle]");
  expect(load(storage).cycles).toHaveLength(2);
  expect(load(storage).cycles[1]).toMatchObject({ startDate: "2026-11-25", startReading: 10400 });
});

test("a lower reading offers the new-meter / new-bill path", () => {
  const { root } = renderHome(storeWith([["2026-10-21", 10200]]));
  fill(root, { kwh: "50", rdate: "2026-10-25" });
  click(root, "[data-action=add-reading]");
  expect(root.querySelector("[role=alert] [data-action=open-new-bill]")).not.toBeNull();
});

test("hours-less uses the AC default when the biggest measured appliance is a small fan", () => {
  const s = storeWith([["2026-10-21", 10200], ["2026-11-10", 10372]]);
  s.appliances = [{ name: "Ceiling fan", watts: 75, measuredAt: "2026-11-10" }, { name: "Broken", watts: 0, measuredAt: "2026-11-10" }];
  const { text } = renderHome(s);
  expect(text).not.toContain("Infinity");
  expect(text).not.toContain("Ceiling fan a day");
  expect(text).toContain("2.2 hours less AC");
});

test("says plainly when the 500 line is already passed", () => {
  const { text } = renderHome(storeWith([["2026-11-10", 10520]]));
  expect(text).toContain("passed 500 units");
});

test("past every line still explains itself", () => {
  const { text } = renderHome(storeWith([["2026-11-25", 11010]]));
  expect(text).toContain("passed 500 units");
});

test("once the expected reading date has passed, home asks for the new bill even without a new reading", () => {
  vi.setSystemTime(new Date("2026-12-05T10:00:00"));
  expect(renderHome(storeWith([["2026-10-21", 10200], ["2026-11-10", 10372]])).text).toContain("new bill");
});

test("a reading dated in the future is rejected", () => {
  const { root, storage } = renderHome(storeWith([["2026-10-21", 10200]]));
  fill(root, { kwh: "10300", rdate: "2026-12-01" }); // clock is 2026-11-26
  click(root, "[data-action=add-reading]");
  expect(load(storage).cycles[0].readings).toHaveLength(1);
  expect(root.querySelector("[role=alert]")!.textContent).not.toBe("");
});

test("the chart keeps visible bars with 60 readings in one bill", () => {
  const readings: [string, number][] = Array.from({ length: 55 }, (_, i) => {
    const d = new Date(Date.UTC(2026, 9, 2 + i)).toISOString().slice(0, 10);
    return [d, 10000 + (i + 1) * 5];
  });
  const { root } = renderHome(storeWith(readings));
  const widths = [...root.querySelectorAll(".chart rect")].map((r) => Number(r.getAttribute("width")));
  expect(widths.length).toBeGreaterThan(0);
  expect(widths.every((w) => w > 0)).toBe(true);
});

test("switching language keeps what you've typed", () => {
  const { root } = renderHome(storeWith([["2026-10-21", 10200]]));
  fill(root, { kwh: "10333" });
  click(root, "[data-action=lang]");
  expect(root.querySelector<HTMLInputElement>("[name=kwh]")!.value).toBe("10333");
});

test("preview mode shows an unverified state's rupees with a warning; without preview, units only", () => {
  const s = storeWith([["2026-10-21", 10200], ["2026-11-10", 10372]], "TG");
  s.setup = { ...s.setup!, state: "TG", months: 1 };
  s.cycles[0] = { ...s.cycles[0], expectedEndDate: "2026-11-30" };
  expect(renderHome(s).text).not.toContain("₹");
  localStorage.setItem("detective.preview", "1");
  try {
    const { text } = renderHome(s);
    expect(text).toContain("₹");
    expect(text).toMatch(/haven't been checked against real bills/);
  } finally {
    localStorage.removeItem("detective.preview");
  }
});
