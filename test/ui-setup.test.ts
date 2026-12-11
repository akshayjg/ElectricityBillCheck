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
  fill(root, { reading: "10000", date: "2026-10-01", months: "2", phase: "1", load: "3000", board: "kseb" });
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
  click(root, "[data-action=lang]");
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

test("a reading date more than 120 days old is rejected (a mistyped year)", () => {
  const st = fakeStorage();
  const root = document.createElement("div");
  mount(root, st);
  fill(root, { reading: "10000", date: "2023-10-01" });
  click(root, "[data-action=save-setup]");
  expect(load(st).setup).toBeNull();
  expect(root.querySelector("[role=alert]")!.textContent).not.toBe("");
});
