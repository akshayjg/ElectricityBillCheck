// @vitest-environment happy-dom
import { beforeEach, expect, test } from "vitest";
import { load, type Store } from "../src/store";
import { blinkClock, resetBlinkFlow } from "../src/ui/blink";
import { mount } from "../src/ui/main";
import { click, fill, seeded, storeWith } from "./helpers";

beforeEach(() => { location.hash = "#/blink"; resetBlinkFlow(); });

function blinkCtx(opts: { impPerKwh?: number } = {}) {
  const s: Store = storeWith([["2026-10-21", 10200], ["2026-11-10", 10372]]);
  s.setup = { ...s.setup!, impPerKwh: opts.impPerKwh };
  const storage = seeded(s);
  const root = document.createElement("div");
  mount(root, storage);
  return { root, storage, saved: () => load(storage) };
}
type Ctx = ReturnType<typeof blinkCtx>;

function measure(ctx: Ctx, taps: number[]) {
  for (const ms of taps) { blinkClock.now = () => ms; click(ctx.root, "[data-action=tap]"); }
  click(ctx.root, "[data-action=done]");
}

test("asks for the meter's imp/kWh first and saves it", () => {
  const ctx = blinkCtx();
  fill(ctx.root, { imp: "3200" });
  click(ctx.root, "[data-action=save-imp]");
  expect(ctx.saved().setup!.impPerKwh).toBe(3200);
});

test("taps 7.5 s apart show 150 W and save the appliance difference", () => {
  const ctx = blinkCtx({ impPerKwh: 3200 });
  click(ctx.root, "[data-flow=appliance]");
  click(ctx.root, "[data-action=next]");
  measure(ctx, [0, 7500, 15000, 22500, 30000]); // off: 150 W
  expect(ctx.root.textContent).toContain("150");
  click(ctx.root, "[data-action=next]");
  measure(ctx, [0, 2500, 5000, 7500, 10000, 12500, 15000, 17500, 20000, 22500, 25000, 27500, 30000]); // on: 450 W
  fill(ctx.root, { customName: "Pump", hours: "2" });
  click(ctx.root, "[data-action=save-appliance]");
  expect(ctx.saved().appliances[0]).toMatchObject({ name: "Pump", watts: 300, hoursPerDay: 2 });
  expect(ctx.root.textContent).toContain("300");
});

test("done stays disabled until there are enough taps", () => {
  const ctx = blinkCtx({ impPerKwh: 3200 });
  click(ctx.root, "[data-flow=alwaysOn]");
  click(ctx.root, "[data-action=next]");
  for (const ms of [0, 5000]) { blinkClock.now = () => ms; click(ctx.root, "[data-action=tap]"); }
  expect(ctx.root.querySelector<HTMLButtonElement>("[data-action=done]")!.disabled).toBe(true);
});

test("always-on test above 150 W points to the checklist and is saved", () => {
  const ctx = blinkCtx({ impPerKwh: 3200 });
  click(ctx.root, "[data-flow=alwaysOn]");
  click(ctx.root, "[data-action=next]");
  measure(ctx, [0, 9000, 18000, 27000, 36000]); // 125 W measured → 180 W with fridge
  expect(ctx.saved().tests[0]).toMatchObject({ kind: "alwaysOn", watts: 180 });
  expect(ctx.root.querySelector('a[href="#/checklist"]')).not.toBeNull();
});

function runEverythingOff(ctx: Ctx, flashed: boolean) {
  click(ctx.root, "[data-flow=everythingOff]");
  click(ctx.root, flashed ? "[data-action=flash-yes]" : "[data-action=flash-no]");
  return ctx.root.textContent ?? "";
}

test("everything-off flash shows the electrician message", () => {
  const ctx = blinkCtx({ impPerKwh: 3200 });
  expect(runEverythingOff(ctx, true)).toMatch(/licensed electrician/i);
  expect(ctx.saved().tests[0]).toMatchObject({ kind: "everythingOff", flashed: true });
});

test("main-switch flash points to the KSEB section office", () => {
  const ctx = blinkCtx({ impPerKwh: 3200 });
  click(ctx.root, "[data-flow=mainSwitch]");
  click(ctx.root, "[data-action=flash-yes]");
  expect(ctx.root.textContent).toMatch(/KSEB section office/);
});

test("results that leave things switched off remind you to switch them back on", () => {
  const ctx = blinkCtx({ impPerKwh: 3200 });
  click(ctx.root, "[data-flow=alwaysOn]");
  click(ctx.root, "[data-action=next]");
  measure(ctx, [0, 9000, 18000, 27000, 36000]);
  expect(ctx.root.textContent).toMatch(/fridge back on/i);
  resetBlinkFlow();
  const ctx2 = blinkCtx({ impPerKwh: 3200 });
  expect(runEverythingOff(ctx2, true)).toMatch(/back on/i);
});

test("a full phone storage during the appliance save shows a message instead of breaking", () => {
  const ctx = blinkCtx({ impPerKwh: 3200 });
  click(ctx.root, "[data-flow=appliance]");
  click(ctx.root, "[data-action=next]");
  measure(ctx, [0, 7500, 15000, 22500, 30000]);
  click(ctx.root, "[data-action=next]");
  measure(ctx, [0, 2500, 5000, 7500, 10000, 12500, 15000, 17500, 20000, 22500, 25000, 27500, 30000]);
  ctx.storage.setItem = () => { throw new DOMException("full", "QuotaExceededError"); };
  fill(ctx.root, { customName: "Pump" });
  click(ctx.root, "[data-action=save-appliance]");
  expect(ctx.root.querySelector("[role=alert].banner")).not.toBeNull();
  expect(ctx.root.querySelector("[data-action=save-appliance]")).not.toBeNull();
});
