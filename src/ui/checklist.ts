import { board } from "../boards";
import { DRAINS, orderDrains, type DrainCard } from "../content/drains";
import { ALWAYS_ON_HIGH_W } from "../engine/blink";
import { project } from "../engine/projection";
import { formatRupees } from "../i18n/index";
import type { AppContext, Screen } from "./context";
import { h } from "./dom";

const MARKS = ["fine", "problem", "skip"] as const;

export const renderChecklist: Screen = (root, ctx) => {
  const { t, store } = ctx;
  const setup = store.setup!;
  const lastAlwaysOn = [...store.tests].reverse().find((x) => x.kind === "alwaysOn");
  const high = (lastAlwaysOn?.watts ?? 0) > ALWAYS_ON_HIGH_W; // stored watts already include the fridge add-back
  const cards = orderDrains(DRAINS.filter((d) => !d.onlyBoard || d.onlyBoard === setup.board), high);
  const done = cards.filter((d) => store.checklist[d.id]).length;

  root.append(
    h("section", { class: "card" },
      h("h2", {}, t("check.title")),
      h("p", {}, t(high ? "check.intro.high" : "check.intro")),
      h("p", { class: "muted" }, t("check.progress", { done, total: cards.length })),
    ),
    ...cards.map((d) => card(ctx, d)),
  );
};

function card(ctx: AppContext, d: DrainCard) {
  const { t, store, lang } = ctx;
  const mark = store.checklist[d.id];
  const el = h("section", { class: mark === "problem" ? "card warn" : "card", "data-card": d.id },
    h("h3", {}, d.name[lang], " ", d.needsElectrician ? h("span", { class: "badge" }, t("check.electrician")) : null),
    h("p", {}, d.why[lang]),
    h("p", {}, h("strong", {}, t("check.how")), " ", d.check[lang]),
  );
  if (d.unitsPerDay[1] > 0) {
    el.append(h("p", { class: "muted" }, t("check.typical", { min: d.unitsPerDay[0], max: d.unitsPerDay[1] }), d.reviewed ? "" : ` ${t("check.beingChecked")}`));
    const impact = savings(ctx, d);
    if (impact) {
      el.append(h("p", {}, t("check.save", { amount: formatRupees(impact.amount) })));
      if (impact.underLine) el.append(h("p", { class: "label" }, t("check.underLine", { n: impact.underLine })));
    }
  }
  el.append(
    h("p", {}, h("strong", {}, t("check.fix")), " ", d.fix[lang]),
    h("div", { class: "row" }, ...MARKS.map((m) =>
      h("button", {
        class: m === mark ? "small-btn on" : "small-btn",
        "data-mark": m,
        "aria-pressed": m === mark ? "true" : "false",
        onclick: () => ctx.save({ ...store, checklist: { ...store.checklist, [d.id]: m } }),
      }, t(`check.mark.${m}`)))),
  );
  return el;
}

/** If this drain is wasting its maximum all cycle, what fixing it saves per bill, and whether that alone gets you under the line. */
function savings(ctx: AppContext, d: DrainCard): { amount: number; underLine?: number } | null {
  const s = ctx.store.setup!;
  const b = board(s.board);
  const c = ctx.store.cycles.at(-1)!;
  const p = project(c);
  if (!b.estimate || !p) return null;
  const waste = d.unitsPerDay[1] * 30 * s.months;
  const without = Math.max(0, p.projected - waste);
  const amount = b.estimate(p.projected, s, c.expectedEndDate).total - b.estimate(without, s, c.expectedEndDate).total;
  const limit = 250 * s.months;
  return { amount, underLine: p.projected > limit && without <= limit ? limit : undefined };
}
