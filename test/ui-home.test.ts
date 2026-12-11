// @vitest-environment happy-dom
import { beforeEach, expect, test, vi } from "vitest";
import { load } from "../src/store";
import { mount } from "../src/ui/main";
import { click, fill, seeded, storeWith } from "./helpers";
import type { Store } from "../src/store";

beforeEach(() => { location.hash = "#/home"; vi.restoreAllMocks(); });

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
