// @vitest-environment happy-dom
import { beforeEach, expect, test } from "vitest";
import { load, type Store } from "../src/store";
import { mount } from "../src/ui/main";
import { click, seeded, storeWith } from "./helpers";

beforeEach(() => { location.hash = "#/checklist"; });

const seed = () => storeWith([["2026-10-21", 10200], ["2026-11-10", 10372]]);
function renderChecklist(s: Store) {
  const storage = seeded(s);
  const root = document.createElement("div");
  mount(root, storage);
  return { root, storage };
}

test("marks a card and keeps it after reload", () => {
  const { root, storage } = renderChecklist(seed());
  click(root, "[data-card=pump] [data-mark=problem]");
  expect(load(storage).checklist.pump).toBe("problem");
  const again = document.createElement("div");
  mount(again, storage);
  expect(again.querySelector("[data-card=pump] [data-mark=problem]")!.className).toContain("on");
});

test("unreviewed ranges say they are being checked", () => {
  expect(renderChecklist(seed()).root.textContent).toMatch(/being checked/i);
});

test("KSEB shows what fixing a drain could save; units-only does not", () => {
  expect(renderChecklist(seed()).root.querySelector("[data-card=pump]")!.textContent).toContain("₹");
  const other = renderChecklist(storeWith([["2026-10-21", 10200], ["2026-11-10", 10372]], "other"));
  expect(other.root.textContent).not.toContain("₹");
  expect(other.root.querySelector("[data-card=daytime]")).toBeNull();
});

test("a high always-on test puts always-on causes first", () => {
  const s = seed();
  s.tests = [{ kind: "alwaysOn", date: "2026-11-10", watts: 300 }];
  const first = renderChecklist(s).root.querySelector("[data-card]")!.getAttribute("data-card");
  expect(["inverter", "pump", "fridge", "leakage", "standby", "outdoor"]).toContain(first);
});

test("units-only state with a limit says when fixing a drain alone keeps you under it", () => {
  const s = storeWith([["2026-10-21", 10200], ["2026-11-10", 10372]], "other");
  s.setup = { ...s.setup!, state: "TG", lineMonthly: 250 };
  const text = renderChecklist(s).root.querySelector("[data-card=leakage]")!.textContent!;
  expect(text).toContain("under 500 units");
  expect(text).not.toContain("₹");
});

test("rupee figures after the known tariff are marked provisional on the checklist too", () => {
  const s = seed();
  s.cycles[0] = { ...s.cycles[0], expectedEndDate: "2027-05-01" };
  expect(renderChecklist(s).root.querySelector("[data-card=pump]")!.textContent).toMatch(/provisional/i);
});
