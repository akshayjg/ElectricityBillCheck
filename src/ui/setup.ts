import { billingMonthsFor, boardFor, schemeFor, type Setup } from "../boards";
import { STATES } from "../content/states";
import { addDays, daysBetween, today } from "../engine/dates";
import type { BillMonths } from "../engine/generic";
import { parseReading, startCycle } from "../store";
import type { Screen } from "./context";
import { field, h, select } from "./dom";

/** A bill's reading is at most about two months old; older usually means a mistyped year. */
export const MAX_BILL_AGE_DAYS = 120;

export const renderSetup: Screen = (root, ctx) => {
  const { t, store } = ctx;
  const s = store.setup;
  const firstTime = !s;
  const alert = h("p", { role: "alert", class: "alert" });

  const reading = h("input", { name: "reading", inputmode: "decimal", autocomplete: "off", placeholder: "e.g. 10372" });
  const date = h("input", { name: "date", type: "date", value: today(), max: today() });
  const load = h("input", { name: "load", type: "number", inputmode: "numeric", min: "100", step: "100", value: String(s?.connectedLoadW ?? 3000) });
  const bpl = h("input", { name: "bpl", type: "checkbox", checked: s?.bpl ?? false });
  const initialState = s?.state ?? (s?.board === "other" ? "" : "KL");
  const state = select("state", initialState, [["", t("setup.state.pick")], ...STATES.map((x): [string, string] => [x.code, x.name])]);
  const limit = h("input", { name: "limit", type: "number", inputmode: "numeric", min: "1", value: s?.lineMonthly ? String(s.lineMonthly) : "" });
  const limitField = field(t("setup.limit"), limit, t("setup.limit.hint"));
  limitField.setAttribute("data-field", "limit");
  const months = select("months", String(s?.months ?? 2), [["2", t("setup.months.2")], ["1", t("setup.months.1")], ["3", t("setup.months.3")]]);
  const scheme = h("input", { name: "scheme", type: "checkbox", checked: s?.scheme ?? false });
  const schemeText = h("span", {});
  const schemeField = h("label", { class: "check", "data-field": "scheme" }, scheme, schemeText);
  const syncState = (changed: boolean) => {
    const code = state.value;
    const sc = schemeFor(code);
    limitField.hidden = code === "KL";
    schemeField.hidden = !sc;
    if (sc) schemeText.textContent = t("setup.scheme", { name: sc.name });
    // a scheme's free-units line doubles as the household's own limit while the state runs units-only
    const free = sc?.kind === "zeroBillUpTo" ? sc.units : sc?.kind === "cappedSubsidy" ? sc.freeUpTo : undefined;
    if (changed && free && !limit.value) limit.value = String(free);
    const bm = billingMonthsFor(code);
    if (changed && firstTime && bm) months.value = String(bm);
  };
  state.addEventListener("change", () => syncState(true));
  syncState(false);

  const onSave = () => {
    const f = (n: string) => (root.querySelector(`[name="${n}"]`) as HTMLInputElement).value;
    const loadW = Number(f("load"));
    if (!(loadW >= 100)) return void (alert.textContent = t("setup.err.load"));
    if (!state.value) return void (alert.textContent = t("setup.err.state"));
    const lineMonthly = state.value === "KL" || limit.value === "" ? undefined : Number(limit.value);
    if (lineMonthly !== undefined && !(lineMonthly >= 1)) return void (alert.textContent = t("setup.err.limit"));
    const setup: Setup = {
      board: boardFor(state.value),
      state: state.value,
      ...(lineMonthly ? { lineMonthly } : {}),
      months: Number(f("months")) as BillMonths,
      phase: f("phase") as "1" | "3",
      connectedLoadW: loadW,
      bpl: bpl.checked,
      impPerKwh: s?.impPerKwh,
      lang: ctx.lang,
      ...(schemeFor(state.value) ? { scheme: scheme.checked } : {}),
    };
    if (!firstTime) {
      const c = store.cycles.at(-1);
      // a change of billing period moves the current bill's expected end
      const cycles = c && setup.months !== s.months
        ? [...store.cycles.slice(0, -1), { ...c, expectedEndDate: addDays(c.startDate, 30 * setup.months) }]
        : store.cycles;
      if (ctx.save({ ...store, setup, cycles })) ctx.go("#/home");
      return;
    }
    const kwh = parseReading(f("reading"));
    if (kwh === null) return void (alert.textContent = t("setup.err.reading"));
    if (!f("date") || f("date") > today()) return void (alert.textContent = t("setup.err.date"));
    if (daysBetween(f("date"), today()) > MAX_BILL_AGE_DAYS) return void (alert.textContent = t("setup.err.dateOld"));
    if (ctx.save(startCycle({ ...store, setup }, f("date"), kwh))) ctx.go("#/home");
  };

  root.append(
    h("section", { class: "card" },
      h("h2", {}, t(firstTime ? "setup.title" : "setup.editTitle")),
      firstTime ? h("p", {}, t("setup.intro")) : null,
      field(t("setup.state"), state),
      limitField,
      schemeField,
      firstTime ? field(t("setup.reading"), reading, t("setup.reading.hint")) : null,
      firstTime ? field(t("setup.date"), date, t("setup.date.hint")) : null,
      field(t("setup.months"), months),
      field(t("setup.phase"), select("phase", s?.phase ?? "1", [["1", t("setup.phase.1")], ["3", t("setup.phase.3")]]), t("setup.phase.hint")),
      field(t("setup.load"), load, t("setup.load.hint")),
      h("label", { class: "check" }, bpl, h("span", {}, t("setup.bpl"))),
      alert,
      h("button", { class: "big", "data-action": "save-setup", onclick: onSave }, t("setup.save")),
    ),
  );
};
