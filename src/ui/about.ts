import { activeBoard } from "../boards";
import { today } from "../engine/dates";
import { formatRupees } from "../i18n/index";
import type { Screen } from "./context";
import { h } from "./dom";

export const renderAbout: Screen = (root, ctx) => {
  const { t, store } = ctx;
  const setup = store.setup!;
  const b = activeBoard(setup);
  const card = h("section", { class: "card" }, h("h2", {}, t("about.title")));
  root.append(card);

  if (b.estimate) {
    const s = { ...setup, months: 2 as const, phase: "1" as const, bpl: false };
    const at = (u: number) => b.estimate!(u, s, today()).total;
    card.append(
      h("p", {}, t("about.telescopic")),
      h("p", {}, t("about.flat")),
      h("table", {},
        h("tbody", {},
          h("tr", {}, h("td", {}, t("about.units", { n: 500 })), h("td", {}, formatRupees(at(500)))),
          h("tr", {}, h("td", {}, t("about.units", { n: 501 })), h("td", {}, h("strong", {}, formatRupees(at(501))))))),
      h("p", {}, t("about.cliff", { jump: formatRupees(at(501) - at(500)) })),
      h("p", { class: "muted" }, t("about.extras")),
    );
  } else {
    card.append(h("p", {}, t("about.otherBoard")));
  }
  root.append(
    h("section", { class: "card" }, h("h2", {}, t("about.forecast.title")), h("p", {}, t("about.forecast"))),
    h("section", { class: "card good" }, h("h2", {}, t("about.privacy.title")), h("p", {}, t("about.privacy"))),
  );
};
