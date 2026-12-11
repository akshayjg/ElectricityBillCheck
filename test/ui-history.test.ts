// @vitest-environment happy-dom
import { beforeEach, expect, test, vi } from "vitest";
import { exportStore, load, type Store } from "../src/store";
import { historyRows, restore } from "../src/ui/history";
import { mount } from "../src/ui/main";
import { seeded, storeWith } from "./helpers";

beforeEach(() => { vi.restoreAllMocks(); });

const seed = () => storeWith([["2026-10-21", 10200], ["2026-11-10", 10372]]);
function seedTwoCycles(): Store {
  const s = seed();
  s.cycles.push({ startDate: "2026-11-30", startReading: 10540, expectedEndDate: "2027-01-29", readings: [] });
  return s;
}

test("restoring a non-backup file changes nothing", async () => {
  const st = seeded(seed());
  const before = load(st);
  expect(await restore(st, new File(["hello"], "x.json"))).toBe("invalid");
  expect(load(st)).toEqual(before);
});

test("restoring a real backup replaces the data after confirmation", async () => {
  const st = seeded(seed());
  vi.spyOn(window, "confirm").mockReturnValueOnce(true);
  expect(await restore(st, new File([exportStore(seedTwoCycles())], "b.json"))).toBe("ok");
  expect(load(st).cycles).toHaveLength(2);
});

test("actual units of a finished cycle come from the next cycle's start", () => {
  expect(historyRows(seedTwoCycles())[0]).toMatchObject({ startDate: "2026-10-01", actual: 540, projected: 558 });
  expect(historyRows(seedTwoCycles())[1].actual).toBeUndefined();
});

test("home nudges for a backup until one is saved this cycle", () => {
  location.hash = "#/home";
  const st = seeded(seed());
  const root = document.createElement("div");
  mount(root, st);
  expect(root.querySelector("[data-nudge=backup]")).not.toBeNull();
  st.setItem("detective.lastBackup", "2026-11-10");
  const again = document.createElement("div");
  mount(again, st);
  expect(again.querySelector("[data-nudge=backup]")).toBeNull();
});

test("the bills page shows the 500 vs 501 cliff for KSEB", () => {
  location.hash = "#/about";
  const root = document.createElement("div");
  mount(root, seeded(seed()));
  expect(root.textContent).toContain("₹3,472");
  expect(root.textContent).toContain("₹4,160");
});

test("restoring a backup also restores its language", async () => {
  location.hash = "#/history";
  const s = seed();
  const st = seeded(s);
  const root = document.createElement("div");
  mount(root, st);
  const backup = { ...seed(), setup: { ...seed().setup!, lang: "ml" as const } };
  vi.spyOn(window, "confirm").mockReturnValueOnce(true);
  const input = root.querySelector<HTMLInputElement>("[name=restore]")!;
  Object.defineProperty(input, "files", { value: [new File([exportStore(backup)], "b.json")], configurable: true });
  input.dispatchEvent(new Event("change"));
  await new Promise((r) => setTimeout(r, 0));
  await new Promise((r) => setTimeout(r, 0));
  expect(root.querySelector("h1")!.textContent).toBe("വൈദ്യുതി ഡിറ്റക്ടീവ്");
});

test("the bills page for a previewed state names its regulator, its first jump and its open questions", () => {
  location.hash = "#/about";
  const s = seed();
  s.setup = { ...s.setup!, board: "TG", state: "TG", months: 1 };
  localStorage.setItem("detective.preview", "1");
  try {
    const root = document.createElement("div");
    mount(root, seeded(s));
    const text = root.textContent!;
    expect(text).toContain("TGERC");
    expect(text).toContain("₹353"); // 252.50 energy + ₹70 customer + 3 kW × ₹10
    expect(text).toContain("₹465"); // 344.80 + ₹90 + ₹30
    expect(text).toContain("from 100 to 101 units");
    expect(text).toMatch(/Electricity duty/);
  } finally {
    localStorage.removeItem("detective.preview");
  }
});
