import { activeBoard, linesFor } from "../boards";
import { STATE_TARIFFS } from "../tariff/states/index";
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

  const file = STATE_TARIFFS[b.id];
  if (b.estimate && file) {
    // A state tariff file (preview or verified): show its first jump and what's still unconfirmed.
    card.firstElementChild!.textContent = t("about.state.title");
    const line = linesFor(setup)?.[0];
    const at = (u: number) => b.estimate!(u, setup, today()).total;
    card.append(h("p", {}, t("about.state.source", { regulator: file.regulator, discom: file.discom })));
    if (line !== undefined) {
      card.append(
        h("table", {}, h("tbody", {},
          h("tr", {}, h("td", {}, t("about.state.units", { n: line })), h("td", {}, formatRupees(at(line)))),
          h("tr", {}, h("td", {}, t("about.state.units", { n: line + 1 })), h("td", {}, h("strong", {}, formatRupees(at(line + 1))))))),
        h("p", {}, t("about.state.jump", { n: line, m: line + 1, jump: formatRupees(at(line + 1) - at(line)) })),
      );
    }
    if (file.gaps.length) card.append(h("h3", {}, t("about.state.gaps")), h("ul", {}, ...file.gaps.map((g) => h("li", {}, g))));
    card.append(h("h3", {}, t("about.state.sources")), h("ul", {}, ...file.sources.map((x) => h("li", {}, h("a", { href: x.url, target: "_blank", rel: "noopener" }, x.title)))));
  } else if (b.estimate) {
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
