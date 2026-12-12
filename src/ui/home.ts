import { activeBoard, linesFor } from "../boards";
import { APPLIANCE_DEFAULTS, applianceName } from "../content/drains";
import { daysBetween, today } from "../engine/dates";
import { detectJump, hoursLess, lineFor, project, type Cycle } from "../engine/projection";
import { formatRupees } from "../i18n/index";
import { googleCalendarUrl, icsText, isAndroid } from "../reminder";
import { addReading, parseReading, startCycle } from "../store";
import type { AppContext, Screen } from "./context";
import { field, h } from "./dom";
import { needsBackup } from "./history";

const fmtDate = (d: string, lang: string) =>
  new Date(`${d}T00:00:00`).toLocaleDateString(`${lang}-IN`, { day: "numeric", month: "short" });

export const renderHome: Screen = (root, ctx) => {
  const { t, store } = ctx;
  const cycle = store.cycles.at(-1)!;
  const p = project(cycle);
  const last = cycle.readings.at(-1);

  // 1. where we are
  const day = daysBetween(cycle.startDate, last?.date ?? cycle.startDate);
  const total = daysBetween(cycle.startDate, cycle.expectedEndDate);
  root.append(
    h("section", { class: "card" },
      h("div", { class: "big-number" }, t("home.unitsSoFar", { n: p?.unitsSoFar ?? (last ? Math.round((last.kwh - cycle.startReading) * 10) / 10 : 0) })),
      h("p", { class: "muted" }, t("home.dayOf", { day, total })),
      readerDate(ctx, cycle),
    ),
  );

  // 2–3. projection, bill, the line
  root.append(forecastCard(ctx, cycle, p));

  // 4. jump alert
  const jump = detectJump(cycle);
  if (jump) {
    root.append(
      h("section", { class: "card warn" },
        h("h2", {}, t("home.jump.title")),
        h("p", {}, t("home.jump.text", { from: jump.from, to: jump.to, since: fmtDate(jump.sinceDate, ctx.lang) })),
        h("p", {}, h("a", { href: "#/checklist" }, t("home.jump.checks")), " · ", h("a", { href: "#/blink" }, t("home.jump.test"))),
      ),
    );
  }

  // 5. add a reading
  root.append(addReadingCard(ctx));

  // 6. chart
  if (cycle.readings.length >= 2) root.append(h("section", { class: "card" }, h("h2", {}, t("home.chart")), chart(cycle, !!jump)));

  // 7. reminder, backup nudge
  root.append(reminderCard(ctx));
  if (needsBackup(ctx.storage, store)) {
    root.append(h("section", { class: "card", "data-nudge": "backup" }, h("p", {}, t("home.backupNudge"), " ", h("a", { href: "#/history" }, t("hist.backup.save")))));
  }
};

function readerDate(ctx: AppContext, cycle: Cycle) {
  const { t } = ctx;
  const wrap = h("p", { class: "row" }, t("home.readerExpected", { date: fmtDate(cycle.expectedEndDate, ctx.lang) }));
  const edit = () => {
    const input = h("input", { type: "date", name: "expectedEnd", value: cycle.expectedEndDate, min: cycle.startDate });
    const ok = h("button", {
      class: "small-btn",
      onclick: () => {
        if (!input.value || input.value <= cycle.startDate) return;
        const cycles = [...ctx.store.cycles.slice(0, -1), { ...cycle, expectedEndDate: input.value }];
        ctx.save({ ...ctx.store, cycles });
      },
    }, t("common.save"));
    wrap.replaceChildren(field(t("home.readerExpected.edit"), input), ok);
  };
  wrap.append(h("button", { class: "link", onclick: edit }, t("common.change")));
  return wrap;
}

function forecastCard(ctx: AppContext, cycle: Cycle, p: ReturnType<typeof project>) {
  const { t, store } = ctx;
  const setup = store.setup!;
  const b = activeBoard(setup);

  if (!cycle.readings.length) return h("section", { class: "card" }, h("p", {}, t("home.firstReading")));
  if (!p) return h("section", { class: "card" }, h("p", {}, t("home.tomorrow")));

  if (p.status === "readerDue" || today() > cycle.expectedEndDate) {
    return h("section", { class: "card warn" },
      h("h2", {}, t("home.readerDue")),
      h("p", {}, t("home.readerDue.text")),
      newBillForm(ctx, cycle),
    );
  }

  const lines = linesFor(setup);
  const limit = lines?.[0];
  const over = limit !== undefined && p.projected > limit;
  const card = h("section", { class: over ? "card warn" : "card" },
    h("h2", {}, t("home.heading", { n: p.projected })),
    h("p", { class: "muted" }, t(cycle.readings.length >= 3 ? "home.method.blend" : "home.method.average")),
  );
  if (limit !== undefined && p.unitsSoFar > limit) card.append(h("p", { class: "label" }, t("home.passed", { n: limit })));

  const est = b.estimate?.(p.projected, setup, cycle.expectedEndDate);
  if (est) {
    card.append(h("p", {}, h("strong", {}, t("home.bill", { amount: formatRupees(est.total) })), " ", h("small", {}, t("home.bill.note"))));
    if (est.provisional) card.append(h("p", { class: "muted" }, t("home.provisional")));
    if (!b.live) card.append(h("p", { class: "badge" }, t("home.unverified")));
  }

  const line = lines ? lineFor(p, lines) : null;
  if (line) {
    if (est && b.estimate) {
      const atTarget = b.estimate(line.target, setup, cycle.expectedEndDate);
      card.append(h("p", {}, t("home.under", { target: line.target, amount: formatRupees(atTarget.total), save: formatRupees(est.total - atTarget.total) })));
    } else {
      card.append(h("p", {}, t("home.underUnits", { target: line.target })));
    }
    card.append(h("p", { class: "big-number" }, t("home.budget", { n: line.budgetPerDay })));
    const pick = hoursAppliance(ctx, line.savePerDay);
    if (pick) card.append(h("p", {}, t("home.hours", { h: Math.round(hoursLess(line.savePerDay, pick.watts) * 10) / 10, name: pick.name })));
  } else if (limit !== undefined && !over) {
    card.className = "card good";
    card.append(h("p", {}, t("home.onTrack", { n: limit })));
  }
  if (over && b.lines) card.append(h("p", { class: "muted" }, t("home.tod")));
  if (!lines && !b.estimate) card.append(h("p", { class: "muted" }, t("home.setLimit"), " ", h("a", { href: "#/setup" }, t("common.change"))));
  return card;
}

/** The biggest measured appliance whose "hours less" makes sense (≤ 24 h), else the 1.5-ton AC default. */
function hoursAppliance(ctx: AppContext, savePerDay: number): { name: string; watts: number } | undefined {
  const fits = (w: number) => w > 0 && hoursLess(savePerDay, w) <= 24;
  const measured = [...ctx.store.appliances].sort((x, y) => y.watts - x.watts).find((a) => fits(a.watts));
  if (measured) return measured;
  const ac = APPLIANCE_DEFAULTS.find((a) => a.id === "ac15")!;
  return fits(ac.watts) ? { name: applianceName(ac, ctx.lang), watts: ac.watts } : undefined;
}

/** Start the next bill from a new bill's reading, or from a replaced meter's reading. */
function newBillForm(ctx: AppContext, cycle: Cycle) {
  const { t } = ctx;
  const reading = h("input", { name: "newStart", inputmode: "decimal", autocomplete: "off" });
  const date = h("input", { name: "newStartDate", type: "date", value: today(), max: today() });
  const alert = h("p", { role: "alert", class: "alert" });
  const start = () => {
    const kwh = parseReading(reading.value);
    if (kwh === null) return void (alert.textContent = t("setup.err.reading"));
    if (!date.value || date.value <= cycle.startDate || date.value > today()) return void (alert.textContent = t("home.err.newBillDate"));
    ctx.save(startCycle(ctx.store, date.value, kwh));
  };
  return h("div", { "data-form": "new-bill" },
    h("p", { class: "muted" }, t("home.newBill.hint")),
    field(t("setup.reading"), reading), field(t("setup.date"), date), alert,
    h("button", { class: "big", "data-action": "new-cycle", onclick: start }, t("home.newCycle")),
  );
}

function addReadingCard(ctx: AppContext) {
  const { t } = ctx;
  const kwh = h("input", { name: "kwh", inputmode: "decimal", autocomplete: "off", placeholder: "e.g. 10372" });
  const date = h("input", { name: "rdate", type: "date", value: today(), max: today() });
  const alert = h("p", { role: "alert", class: "alert" });
  const card = h("section", { class: "card" });
  const openNewBill = () => {
    card.querySelector("[data-form=new-bill]")?.remove();
    card.append(newBillForm(ctx, ctx.store.cycles.at(-1)!));
  };
  const newBillButton = () => h("button", { class: "link", "data-action": "open-new-bill", onclick: openNewBill }, t("home.newBill.open"));
  const add = () => {
    const value = parseReading(kwh.value);
    if (value === null) return void (alert.textContent = t("setup.err.reading"));
    if (!date.value) return void (alert.textContent = t("home.err.order"));
    if (date.value > today()) return void (alert.textContent = t("home.err.future"));
    const reading = { date: date.value, kwh: value };
    let r = addReading(ctx.store, reading);
    if (r.ok && r.needsConfirm) {
      if (!window.confirm(t("home.confirmBig"))) return;
      r = addReading(ctx.store, reading, true);
    }
    if (!r.ok && r.reason === "lower") return void alert.replaceChildren(t("home.err.lower"), " ", newBillButton());
    if (!r.ok) return void (alert.textContent = t("home.err.order"));
    ctx.save(r.store);
  };
  card.append(
    h("h2", {}, t("home.add")),
    field(t("home.add.reading"), kwh, t("home.add.hint")),
    field(t("home.add.date"), date),
    alert,
    h("button", { class: "big", "data-action": "add-reading", onclick: add }, t("home.add.button")),
    newBillButton(),
  );
  return card;
}

/** Bars of units/day for each interval between readings. */
function chart(cycle: Cycle, jump: boolean) {
  const pts = [{ date: cycle.startDate, kwh: cycle.startReading }, ...cycle.readings];
  const MAX_BARS = 30; // keep bars readable on a phone; older intervals drop off the left
  const rates = pts.slice(1).map((r, i) => (r.kwh - pts[i].kwh) / Math.max(1, daysBetween(pts[i].date, r.date))).slice(-MAX_BARS);
  const max = Math.max(...rates, 1);
  const w = 300, hgt = 120, gap = 6, bw = (w - gap * (rates.length - 1)) / rates.length;
  const ns = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(ns, "svg");
  svg.setAttribute("viewBox", `0 0 ${w} ${hgt}`);
  svg.setAttribute("class", "chart");
  svg.setAttribute("role", "img");
  svg.setAttribute("aria-label", rates.map((r) => r.toFixed(1)).join(", "));
  rates.forEach((r, i) => {
    const bh = Math.max(2, (r / max) * (hgt - 4));
    const rect = document.createElementNS(ns, "rect");
    rect.setAttribute("x", String(i * (bw + gap)));
    rect.setAttribute("y", String(hgt - bh));
    rect.setAttribute("width", String(bw));
    rect.setAttribute("height", String(bh));
    if (jump && i === rates.length - 1) rect.setAttribute("class", "jump");
    svg.append(rect);
  });
  return svg;
}

function reminderCard(ctx: AppContext) {
  const { t } = ctx;
  const title = t("reminder.title");
  const details = `${t("reminder.details")} ${location.origin}`;
  const start = today();
  if (isAndroid(navigator.userAgent)) {
    return h("section", { class: "card" },
      h("a", { class: "big secondary", href: googleCalendarUrl(title, details, start), target: "_blank", rel: "noopener", style: "text-align:center;text-decoration:none" }, t("reminder.button")));
  }
  const download = () => {
    const url = URL.createObjectURL(new Blob([icsText(title, details, start)], { type: "text/calendar" }));
    const a = h("a", { href: url, download: "meter-reminder.ics" });
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  return h("section", { class: "card" }, h("button", { class: "big secondary", onclick: download }, t("reminder.button")));
}
