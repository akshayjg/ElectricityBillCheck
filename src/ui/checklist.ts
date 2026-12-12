import { activeBoard, linesFor } from "../boards";
import { DRAINS, cardText, orderDrains, type DrainCard } from "../content/drains";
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
    h("h3", {}, cardText(d, "name", lang), " ", d.needsElectrician ? h("span", { class: "badge" }, t("check.electrician")) : null),
    h("p", {}, cardText(d, "why", lang)),
    h("p", {}, h("strong", {}, t("check.how")), " ", cardText(d, "check", lang)),
  );
  if (d.unitsPerDay[1] > 0) {
    el.append(h("p", { class: "muted" }, t("check.typical", { min: d.unitsPerDay[0], max: d.unitsPerDay[1] }), d.reviewed ? "" : ` ${t("check.beingChecked")}`));
    const impact = savings(ctx, d);
    if (impact?.amount !== undefined) {
      el.append(h("p", {}, t("check.save", { amount: formatRupees(impact.amount) })));
      if (impact.provisional) el.append(h("p", { class: "muted" }, t("home.provisional")));
    }
    if (impact?.underLine) el.append(h("p", { class: "label" }, t("check.underLine", { n: impact.underLine })));
  }
  el.append(
    h("p", {}, h("strong", {}, t("check.fix")), " ", cardText(d, "fix", lang)),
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

/** If this drain is wasting its maximum all cycle: what fixing it saves per bill (rupee boards only),
 *  and whether fixing it alone keeps you under your first line. */
function savings(ctx: AppContext, d: DrainCard): { amount?: number; provisional?: boolean; underLine?: number } | null {
  const s = ctx.store.setup!;
  const b = activeBoard(s);
  const c = ctx.store.cycles.at(-1)!;
  const p = project(c);
  const limit = linesFor(s)?.[0];
  if (!p || (!b.estimate && limit === undefined)) return null;
  const without = Math.max(0, p.projected - d.unitsPerDay[1] * 30 * s.months);
  const top = b.estimate?.(p.projected, s, c.expectedEndDate);
  const amount = top && b.estimate ? top.total - b.estimate(without, s, c.expectedEndDate).total : undefined;
  return { amount, provisional: top?.provisional, underLine: limit !== undefined && p.projected > limit && without <= limit ? limit : undefined };
}
