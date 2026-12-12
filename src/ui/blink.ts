import { activeBoard } from "../boards";
import { APPLIANCE_DEFAULTS, applianceName } from "../content/drains";
import { alwaysOnEstimate, applianceWatts, slowLoadCeiling, wattsFromTaps } from "../engine/blink";
import { today } from "../engine/dates";
import { project } from "../engine/projection";
import { formatRupees } from "../i18n/index";
import type { Store } from "../store";
import type { AppContext, Screen } from "./context";
import { field, h } from "./dom";

/** Clock used for tap timing; tests replace `now`. */
export const blinkClock = { now: () => performance.now() };

type Flow =
  | { kind: "menu" }
  | { kind: "appliance"; step: "intro" | "off" | "switchOn" | "on" | "name" | "result"; off?: number; on?: number; saved?: string }
  | { kind: "alwaysOn"; step: "intro" | "measure" | "result"; watts?: number; high?: boolean }
  | { kind: "everythingOff" | "mainSwitch"; step: "watch" | "result"; flashed?: boolean };

// Flow state outlives re-renders (every save re-renders the screen).
let flow: Flow = { kind: "menu" };
export const resetBlinkFlow = () => void (flow = { kind: "menu" });

export const renderBlink: Screen = (root, ctx) => {
  const { t, store } = ctx;
  const imp = store.setup!.impPerKwh;
  const set = (f: Flow) => { flow = f; root.replaceChildren(); renderBlink(root, ctx); };
  const back = h("button", { class: "link", onclick: () => set({ kind: "menu" }) }, t("blink.back"));

  if (!imp) return void root.append(impCard(ctx));

  if (flow.kind === "menu") {
    const item = (f: Flow["kind"], title: string, text: string) =>
      h("button", { class: "big secondary", "data-flow": f, onclick: () => set(start(f)) }, title, h("br"), h("small", {}, text));
    root.append(
      h("section", { class: "card" },
        h("h2", {}, t("blink.title")),
        h("p", {}, t("blink.intro")),
        item("appliance", t("blink.appliance"), t("blink.appliance.sub")),
        item("alwaysOn", t("blink.alwaysOn"), t("blink.alwaysOn.sub")),
        item("everythingOff", t("blink.everythingOff"), t("blink.everythingOff.sub")),
        item("mainSwitch", t("blink.mainSwitch"), t("blink.mainSwitch.sub")),
        h("button", { class: "link", onclick: () => ctx.save({ ...store, setup: { ...store.setup!, impPerKwh: undefined } }) }, t("blink.changeImp", { imp })),
      ),
    );
    return;
  }

  const f = flow;
  const card = h("section", { class: "card" });
  root.append(card);
  const next = (label: string, go: () => void) => h("button", { class: "big", "data-action": "next", onclick: go }, label);

  if (f.kind === "appliance") {
    card.append(h("h2", {}, t("blink.appliance")));
    if (f.step === "intro") card.append(steps(t("blink.appliance.steps")), next(t("blink.ready"), () => set({ ...f, step: "off" })));
    if (f.step === "off") card.append(h("p", {}, t("blink.measureOff")), tapMeter(ctx, imp, (w) => set({ ...f, step: "switchOn", off: w })));
    if (f.step === "switchOn") card.append(h("p", {}, t("blink.offResult", { w: f.off! })), h("p", {}, t("blink.switchOn")), next(t("blink.ready"), () => set({ ...f, step: "on" })));
    if (f.step === "on") card.append(h("p", {}, t("blink.measureOn")), tapMeter(ctx, imp, (w) => set({ ...f, step: "name", on: w })));
    if (f.step === "name") card.append(nameForm(ctx, f.off!, f.on!));
    if (f.step === "result") {
      const a = store.appliances.at(-1);
      if (!a) return set({ kind: "menu" });
      card.append(h("p", { class: "big-number" }, `${a.watts} W`), h("p", {}, t("blink.savedAs", { name: a.name })));
      const cost = monthlyCost(store, a.watts, a.hoursPerDay);
      if (cost) {
        card.append(h("p", {}, t("blink.cost", { amount: formatRupees(cost.amount), h: a.hoursPerDay! })));
        if (cost.provisional) card.append(h("p", { class: "muted" }, t("home.provisional")));
      }
      card.append(h("button", { class: "big secondary", onclick: () => set(start("appliance")) }, t("blink.another")));
    }
  }

  if (f.kind === "alwaysOn") {
    card.append(h("h2", {}, t("blink.alwaysOn")));
    if (f.step === "intro") card.append(steps(t("blink.alwaysOn.steps")), next(t("blink.ready"), () => set({ ...f, step: "measure" })));
    if (f.step === "measure") {
      card.append(tapMeter(ctx, imp, (w) => {
        const r = alwaysOnEstimate(w);
        flow = { ...f, step: "result", watts: r.watts, high: r.high };
        ctx.save({ ...ctx.store, tests: [...ctx.store.tests, { kind: "alwaysOn", date: today(), watts: r.watts }] });
      }));
    }
    if (f.step === "result") {
      card.className = f.high ? "card warn" : "card good";
      card.append(h("p", { class: "big-number" }, `≈ ${f.watts} W`), h("p", {}, t(f.high ? "blink.alwaysOn.high" : "blink.alwaysOn.ok", { units: Math.round((f.watts! * 24) / 100) / 10 })));
      if (f.high) card.append(h("a", { class: "big", href: "#/checklist", style: "text-align:center;text-decoration:none" }, t("blink.toChecklist")));
    }
  }

  if (f.kind === "everythingOff" || f.kind === "mainSwitch") {
    const kseb = f.kind === "mainSwitch";
    card.append(h("h2", {}, t(kseb ? "blink.mainSwitch" : "blink.everythingOff")));
    if (f.step === "watch") {
      const answer = (flashed: boolean) => {
        flow = { ...f, step: "result", flashed };
        ctx.save({ ...ctx.store, tests: [...ctx.store.tests, { kind: f.kind, date: today(), flashed }] });
      };
      card.append(
        steps(t(kseb ? "blink.mainSwitch.steps" : "blink.everythingOff.steps")),
        countdown(ctx, kseb ? 3 : 5),
        h("p", { class: "label" }, t("blink.didFlash")),
        h("div", { class: "row" },
          h("button", { class: "small-btn", "data-action": "flash-yes", onclick: () => answer(true) }, t("blink.yes")),
          h("button", { class: "small-btn", "data-action": "flash-no", onclick: () => answer(false) }, t("blink.no"))),
      );
    }
    if (f.step === "result") {
      card.className = f.flashed ? "card warn" : "card good";
      const key = kseb ? (f.flashed ? "blink.mainSwitch.yes" : "blink.mainSwitch.no") : f.flashed ? "blink.everythingOff.yes" : "blink.everythingOff.no";
      card.append(h("p", {}, t(key)));
    }
  }
  root.append(back);
};

function start(kind: Flow["kind"]): Flow {
  if (kind === "appliance") return { kind, step: "intro" };
  if (kind === "alwaysOn") return { kind, step: "intro" };
  if (kind === "everythingOff" || kind === "mainSwitch") return { kind, step: "watch" };
  return { kind: "menu" };
}

/** Numbered steps from one string with lines separated by "|". */
const steps = (text: string) => h("ol", { class: "steps" }, ...text.split("|").map((s) => h("li", {}, s.trim())));

function impCard(ctx: AppContext) {
  const { t } = ctx;
  const input = h("input", { name: "imp", inputmode: "numeric", placeholder: "3200" });
  const alert = h("p", { role: "alert", class: "alert" });
  const saveImp = (v: number) => ctx.save({ ...ctx.store, setup: { ...ctx.store.setup!, impPerKwh: v } });
  return h("section", { class: "card" },
    h("h2", {}, t("blink.imp.title")),
    h("p", {}, t("blink.imp.text")),
    h("div", { class: "row" },
      h("button", { class: "small-btn", onclick: () => saveImp(3200) }, "3200"),
      h("button", { class: "small-btn", onclick: () => saveImp(1600) }, "1600")),
    field(t("blink.imp.other"), input),
    alert,
    h("button", {
      class: "big", "data-action": "save-imp",
      onclick: () => {
        const v = Number(input.value.trim());
        if (!Number.isInteger(v) || v < 100 || v > 100000) return void (alert.textContent = t("blink.imp.err"));
        saveImp(v);
      },
    }, t("common.save")),
  );
}

/** The big tap button. Calls done(watts) when the user finishes. */
function tapMeter(ctx: AppContext, imp: number, done: (watts: number) => void) {
  const { t } = ctx;
  const taps: number[] = [];
  let startedAt: number | null = null;
  const status = h("p", { class: "label", "aria-live": "polite" }, t("blink.tapFirst"));
  const doneBtn = h("button", { class: "big", "data-action": "done", disabled: true }, t("blink.done"));
  let watts = 0;

  const update = () => {
    const r = wattsFromTaps(taps, imp);
    const secs = taps.length > 1 ? Math.round((taps.at(-1)! - taps[0]) / 1000) : 0;
    if (r.status === "ok") {
      watts = r.watts;
      status.textContent = t("blink.reading", { w: r.watts, n: taps.length - 1, s: secs });
      doneBtn.disabled = false;
    } else {
      status.textContent = taps.length ? t("blink.keepTapping", { n: Math.max(0, taps.length - 1), s: secs }) : t("blink.tapFirst");
    }
  };
  const tap = h("button", {
    class: "tap", "data-action": "tap",
    onclick: () => { taps.push(blinkClock.now()); startedAt ??= taps[0]; update(); },
  }, t("blink.tap"));
  doneBtn.addEventListener("click", () => done(watts));
  const noFlash = h("button", {
    class: "link",
    onclick: () => done(Math.round(slowLoadCeiling(imp, 60))),
  }, t("blink.noFlash", { w: Math.round(slowLoadCeiling(imp, 60)) }));
  return h("div", {}, status, tap, doneBtn, noFlash);
}

function nameForm(ctx: AppContext, off: number, on: number) {
  const { t } = ctx;
  const watts = applianceWatts(off, on);
  const pick = h("select", { name: "appliance" },
    h("option", { value: "" }, t("blink.pick")),
    ...APPLIANCE_DEFAULTS.map((a) => h("option", { value: applianceName(a, ctx.lang) }, `${applianceName(a, ctx.lang)} (~${a.watts} W)`)));
  const custom = h("input", { name: "customName", autocomplete: "off" });
  const hours = h("input", { name: "hours", type: "number", inputmode: "decimal", min: "0", max: "24", step: "0.5" });
  const alert = h("p", { role: "alert", class: "alert" });
  const save = () => {
    const name = custom.value.trim() || pick.value;
    if (!name) return void (alert.textContent = t("blink.err.name"));
    const hrs = hours.value === "" ? undefined : Number(hours.value);
    if (hrs !== undefined && !(hrs >= 0 && hrs <= 24)) return void (alert.textContent = t("blink.err.hours"));
    const entry = { name, watts, measuredAt: today(), ...(hrs !== undefined ? { hoursPerDay: hrs } : {}) };
    const before = flow;
    if (ctx.save({ ...ctx.store, appliances: [...ctx.store.appliances, entry] }) && before.kind === "appliance") {
      flow = { ...before, step: "result", saved: name };
      ctx.go("#/blink"); // re-render on the result step
    }
  };
  return h("div", {},
    h("p", { class: "big-number" }, `${watts} W`),
    h("p", { class: "muted" }, t("blink.diff", { off, on })),
    field(t("blink.name"), pick),
    field(t("blink.customName"), custom),
    field(t("blink.hours"), hours, t("blink.hours.hint")),
    alert,
    h("button", { class: "big", "data-action": "save-appliance", onclick: save }, t("common.save")),
  );
}

/** Extra rupees per month this appliance adds at its hours, slab effects included (KSEB only). */
function monthlyCost(store: Store, watts: number, hoursPerDay?: number): { amount: number; provisional: boolean } | null {
  const s = store.setup!;
  const b = activeBoard(s);
  const c = store.cycles.at(-1)!;
  const p = project(c);
  if (!b.estimate || !p || !hoursPerDay) return null;
  const extra = (watts / 1000) * hoursPerDay * 30 * s.months;
  const base = Math.max(0, p.projected - extra); // the projection already includes this appliance's use
  const top = b.estimate(p.projected, s, c.expectedEndDate);
  return { amount: (top.total - b.estimate(base, s, c.expectedEndDate).total) / s.months, provisional: top.provisional };
}

/** A visible countdown; purely a guide, the answer buttons work any time. */
function countdown(ctx: AppContext, minutes: number) {
  const el = h("p", { class: "big-number", "aria-live": "off" }, `${minutes}:00`);
  const startBtn = h("button", { class: "small-btn", "data-action": "start-watch" }, ctx.t("blink.startWatch"));
  startBtn.addEventListener("click", () => {
    const end = Date.now() + minutes * 60_000;
    startBtn.remove();
    const id = setInterval(() => {
      const left = Math.max(0, end - Date.now());
      el.textContent = `${Math.floor(left / 60_000)}:${String(Math.floor((left % 60_000) / 1000)).padStart(2, "0")}`;
      if (!left || !el.isConnected) clearInterval(id);
    }, 500);
  });
  return h("div", { class: "row" }, el, startBtn);
}
