// @vitest-environment happy-dom
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { load } from "../src/store";
import { mount } from "../src/ui/main";
import { click, fakeStorage, fill } from "./helpers";

afterEach(() => { vi.useRealTimers(); });
beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date("2026-12-11T10:00:00")); location.hash = ""; });

test("first visit shows setup; saving it lands on home with a cycle", () => {
  const st = fakeStorage();
  const root = document.createElement("div");
  location.hash = "#/home";
  mount(root, st);
  expect(location.hash).toBe("#/setup");
  fill(root, { reading: "10000", date: "2026-10-01", months: "2", phase: "1", load: "3000", state: "KL" });
  click(root, "[data-action=save-setup]");
  expect(location.hash).toBe("#/home");
  expect(load(st).cycles).toHaveLength(1);
  expect(load(st).setup).toMatchObject({ board: "kseb", months: 2, lang: "en" });
});

test("English by default; the toggle switches to Malayalam and is remembered after setup", () => {
  const st = fakeStorage();
  const root = document.createElement("div");
  mount(root, st);
  expect(root.querySelector("h1")!.textContent).toBe("Electricity Detective");
  fill(root, { lang: "ml" });
  expect(root.querySelector("h1")!.textContent).toBe("വൈദ്യുതി ഡിറ്റക്ടീവ്");
  fill(root, { reading: "10000", date: "2026-10-01" });
  click(root, "[data-action=save-setup]");
  expect(load(st).setup!.lang).toBe("ml");
});

test("a bad reading keeps you on setup with a message", () => {
  const st = fakeStorage();
  const root = document.createElement("div");
  mount(root, st);
  fill(root, { reading: "12a45", date: "2026-10-01" });
  click(root, "[data-action=save-setup]");
  expect(location.hash).toBe("#/setup");
  expect(root.querySelector("[role=alert]")!.textContent).not.toBe("");
  expect(load(st).setup).toBeNull();
});

test("another state saves units-only with the household's own monthly limit", () => {
  const st = fakeStorage();
  const root = document.createElement("div");
  mount(root, st);
  fill(root, { state: "TG" });
  fill(root, { reading: "5000", date: "2026-10-01", months: "1", limit: "200" });
  click(root, "[data-action=save-setup]");
  expect(load(st).setup).toMatchObject({ board: "other", state: "TG", lineMonthly: 200, months: 1 });
});

test("the limit field is only offered outside Kerala", () => {
  const root = document.createElement("div");
  mount(root, fakeStorage());
  expect(root.querySelector<HTMLElement>("[data-field=limit]")!.hidden).toBe(true);
  fill(root, { state: "PB" });
  expect(root.querySelector<HTMLElement>("[data-field=limit]")!.hidden).toBe(false);
});

test("a reading date more than 120 days old is rejected (a mistyped year)", () => {
  const st = fakeStorage();
  const root = document.createElement("div");
  mount(root, st);
  fill(root, { reading: "10000", date: "2023-10-01" });
  click(root, "[data-action=save-setup]");
  expect(load(st).setup).toBeNull();
  expect(root.querySelector("[role=alert]")!.textContent).not.toBe("");
});

test("choosing Telangana suggests the Gruha Jyothi 200-unit limit", () => {
  const root = document.createElement("div");
  mount(root, fakeStorage());
  fill(root, { state: "TG" });
  expect(root.querySelector<HTMLInputElement>("[name=limit]")!.value).toBe("200");
});

test("changing two-month to monthly billing moves the current bill's expected end", () => {
  const st = fakeStorage();
  const root = document.createElement("div");
  mount(root, st);
  fill(root, { reading: "10000", date: "2026-11-01", months: "2", state: "KL" });
  click(root, "[data-action=save-setup]");
  expect(load(st).cycles[0].expectedEndDate).toBe("2026-12-31");
  location.hash = "#/setup";
  const again = document.createElement("div");
  mount(again, st);
  fill(again, { months: "1" });
  click(again, "[data-action=save-setup]");
  expect(load(st).cycles[0].expectedEndDate).toBe("2026-12-01");
});

test("West Bengal defaults to three-monthly bills", () => {
  const root = document.createElement("div");
  mount(root, fakeStorage());
  fill(root, { state: "WB" });
  expect(root.querySelector<HTMLSelectElement>("[name=months]")!.value).toBe("3");
});

test("the language picker lists all languages and switches the app, right-to-left for Urdu", () => {
  const root = document.createElement("div");
  mount(root, fakeStorage());
  const picker = root.querySelector<HTMLSelectElement>("select[data-action=lang]")!;
  expect(picker.options).toHaveLength(23);
  fill(root, { lang: "ml" });
  expect(root.querySelector("h1")!.textContent).toBe("വൈദ്യുതി ഡിറ്റക്ടീവ്");
  fill(root, { lang: "ur" });
  expect(document.documentElement.dir).toBe("rtl");
  fill(root, { lang: "en" });
  expect(document.documentElement.dir).toBe("ltr");
});
