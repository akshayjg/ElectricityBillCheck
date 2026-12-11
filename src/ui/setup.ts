import type { Setup } from "../boards";
import { daysBetween, today } from "../engine/dates";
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

  const onSave = () => {
    const f = (n: string) => (root.querySelector(`[name="${n}"]`) as HTMLInputElement).value;
    const loadW = Number(f("load"));
    if (!(loadW >= 100)) return void (alert.textContent = t("setup.err.load"));
    const setup: Setup = {
      board: f("board") as Setup["board"],
      months: Number(f("months")) as 1 | 2,
      phase: f("phase") as "1" | "3",
      connectedLoadW: loadW,
      bpl: bpl.checked,
      impPerKwh: s?.impPerKwh,
      lang: ctx.lang,
    };
    if (!firstTime) {
      if (ctx.save({ ...store, setup })) ctx.go("#/home");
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
      field(t("setup.board"), select("board", s?.board ?? "kseb", [["kseb", t("setup.board.kseb")], ["other", t("setup.board.other")]])),
      firstTime ? field(t("setup.reading"), reading, t("setup.reading.hint")) : null,
      firstTime ? field(t("setup.date"), date, t("setup.date.hint")) : null,
      field(t("setup.months"), select("months", String(s?.months ?? 2), [["2", t("setup.months.2")], ["1", t("setup.months.1")]])),
      field(t("setup.phase"), select("phase", s?.phase ?? "1", [["1", t("setup.phase.1")], ["3", t("setup.phase.3")]]), t("setup.phase.hint")),
      field(t("setup.load"), load, t("setup.load.hint")),
      h("label", { class: "check" }, bpl, h("span", {}, t("setup.bpl"))),
      alert,
      h("button", { class: "big", "data-action": "save-setup", onclick: onSave }, t("setup.save")),
    ),
  );
};
