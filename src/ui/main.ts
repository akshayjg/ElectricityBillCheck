import "@fontsource/noto-sans-malayalam";
import "./style.css";
import { LANGUAGES, dirOf, isLang, makeT, type Lang } from "../i18n/index";
import { load, save, type Store } from "../store";
import type { AppContext, Screen } from "./context";
import { h } from "./dom";
import { renderAbout } from "./about";
import { renderBlink } from "./blink";
import { renderChecklist } from "./checklist";
import { renderHistory } from "./history";
import { renderHome } from "./home";
import { renderSetup } from "./setup";

/** Screens by route; later screens register here. */
export const routes: Record<string, Screen> = { "#/setup": renderSetup, "#/home": renderHome, "#/blink": renderBlink, "#/checklist": renderChecklist,
  "#/history": renderHistory, "#/about": renderAbout };
const NAV = [["#/home", "nav.home"], ["#/blink", "nav.blink"], ["#/checklist", "nav.checklist"], ["#/history", "nav.history"], ["#/about", "nav.about"]];

/** Remember typed text/number/date values so a re-render (e.g. language switch) doesn't wipe them. */
function keepTyped(root: HTMLElement): () => void {
  const values = [...root.querySelectorAll<HTMLInputElement>("input[name]")]
    .filter((i) => !["checkbox", "file", "hidden"].includes(i.type) && i.value !== "")
    .map((i) => [i.name, i.value] as const);
  return () => {
    for (const [name, value] of values) {
      const el = root.querySelector<HTMLInputElement>(`input[name="${name}"]`);
      if (el) el.value = value;
    }
  };
}

export function mount(root: HTMLElement, storage: Storage): void {
  let store: Store = load(storage);
  let lang: Lang = store.setup?.lang ?? "en";
  let notice = "";

  const go = (route: string) => {
    if (location.hash === route) render();
    else location.hash = route; // hashchange re-renders
  };

  const render = () => {
    const t = makeT(lang);
    let route = location.hash;
    if (!store.setup) route = "#/setup";
    else if (!(route in routes)) route = routes["#/home"] ? "#/home" : "#/setup";
    if (location.hash !== route) location.hash = route;

    const ctx: AppContext = {
      store, t, lang, go, storage,
      save(next) {
        const r = save(storage, next);
        if (r.ok && next.setup) lang = next.setup.lang; // e.g. a restored backup brings its language
        if (!r.ok) {
          notice = t("err.storageFull");
          render();
          return false;
        }
        store = next;
        notice = "";
        render();
        return true;
      },
    };

    root.replaceChildren();
    document.documentElement.lang = lang;
    document.documentElement.dir = dirOf(lang);
    const choose = (next: Lang) => {
      const typed = keepTyped(root);
      lang = next;
      if (store.setup) ctx.save({ ...store, setup: { ...store.setup, lang } });
      else render();
      typed();
    };
    const picker = h("select", { class: "lang", name: "lang", "data-action": "lang", "aria-label": t("lang.label") },
      ...LANGUAGES.map((l) => h("option", { value: l.code, lang: l.code, selected: l.code === lang }, l.name)));
    picker.value = lang;
    picker.addEventListener("change", () => isLang(picker.value) && choose(picker.value));
    root.append(h("header", { class: "top" }, h("h1", {}, t("app.title")), picker));
    if (notice) root.append(h("p", { role: "alert", class: "alert banner" }, notice));
    const main = h("main", {});
    root.append(main);
    routes[route](main, ctx);
    if (store.setup) {
      root.append(h("nav", { class: "bottom" },
        ...NAV.filter(([r]) => r in routes).map(([r, key]) => h("a", { href: r, class: r === route ? "on" : "" }, t(key)))));
    }
  };

  window.addEventListener("hashchange", render);
  render();
}

const app = document.getElementById("app");
if (app) {
  // ?preview turns on unverified state figures (for checking them against real bills); ?preview=off turns it off.
  const p = new URLSearchParams(location.search).get("preview");
  if (p !== null) p === "off" ? localStorage.removeItem("detective.preview") : localStorage.setItem("detective.preview", "1");
  mount(app, localStorage);
}
