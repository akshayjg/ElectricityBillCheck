import { today } from "../engine/dates";
import { project } from "../engine/projection";
import { exportStore, importStore, load, save, type Store } from "../store";
import type { Screen } from "./context";
import { h } from "./dom";

export const LAST_BACKUP_KEY = "detective.lastBackup";

export type HistoryRow = { startDate: string; projected?: number; actual?: number; soFar?: number };

/** One row per cycle; a cycle's actual units come from the next cycle's start reading. */
export function historyRows(s: Store): HistoryRow[] {
  return s.cycles.map((c, i) => {
    const next = s.cycles[i + 1];
    const last = c.readings.at(-1);
    return {
      startDate: c.startDate,
      projected: project(c)?.projected,
      actual: next ? Math.round(next.startReading - c.startReading) : undefined,
      soFar: !next && last ? Math.round(last.kwh - c.startReading) : undefined,
    };
  });
}

/** Replace all data with a backup file, after confirmation. Never touches data on a bad file. */
export async function restore(storage: Storage, file: File, question = "Replace everything on this phone with this backup?"): Promise<"ok" | "invalid" | "cancelled" | "quota"> {
  const r = importStore(await file.text());
  if (!r.ok) return "invalid";
  if (!window.confirm(question)) return "cancelled";
  return save(storage, r.store).ok ? "ok" : "quota";
}

export const needsBackup = (storage: Storage, s: Store): boolean => {
  const c = s.cycles.at(-1);
  if (!c || !c.readings.length) return false;
  const last = storage.getItem(LAST_BACKUP_KEY);
  return !last || last < c.startDate;
};

export const renderHistory: Screen = (root, ctx) => {
  const { t, store } = ctx;
  const alert = h("p", { role: "alert", class: "alert" });

  const rows = historyRows(store).reverse();
  root.append(
    h("section", { class: "card" },
      h("h2", {}, t("hist.title")),
      h("table", {},
        h("thead", {}, h("tr", {}, h("th", {}, t("hist.from")), h("th", {}, t("hist.forecast")), h("th", {}, t("hist.actual")))),
        h("tbody", {}, ...rows.map((r) => h("tr", {},
          h("td", {}, r.startDate),
          h("td", {}, r.projected ?? "–"),
          h("td", {}, r.actual ?? (r.soFar !== undefined ? t("hist.soFar", { n: r.soFar }) : "–")))))),
    ),
  );

  root.append(
    h("section", { class: "card" },
      h("h2", {}, t("hist.appliances")),
      store.appliances.length
        ? h("ul", { class: "plain" }, ...store.appliances.map((a, i) => h("li", { class: "row" },
            h("span", {}, `${a.name}: ${a.watts} W`, a.hoursPerDay !== undefined ? ` · ${t("hist.hours", { h: a.hoursPerDay })}` : ""),
            h("button", {
              class: "link", "aria-label": t("hist.delete") + " " + a.name,
              onclick: () => ctx.save({ ...store, appliances: store.appliances.filter((_, j) => j !== i) }),
            }, t("hist.delete")))))
        : h("p", { class: "muted" }, t("hist.noAppliances")),
      store.tests.length
        ? h("ul", { class: "plain" }, ...[...store.tests].reverse().map((x) => h("li", {},
            `${x.date} · ${t(`hist.test.${x.kind}`)}: `,
            x.watts !== undefined ? `${x.watts} W` : t(x.flashed ? "hist.flashed" : "hist.noFlash"))))
        : null,
    ),
  );

  const file = h("input", { type: "file", accept: "application/json,.json", name: "restore", class: "visually-hidden" });
  file.addEventListener("change", async () => {
    const f = file.files?.[0];
    if (!f) return;
    file.value = ""; // so picking the same file again still fires "change"
    const r = await restore(ctx.storage, f, t("hist.confirmRestore"));
    if (r === "ok") ctx.save(load(ctx.storage));
    else if (r === "invalid") alert.textContent = t("hist.notBackup");
    else if (r === "quota") alert.textContent = t("err.storageFull");
  });
  const backup = () => {
    const url = URL.createObjectURL(new Blob([exportStore(store)], { type: "application/json" }));
    h("a", { href: url, download: `detective-backup-${today()}.json` }).click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    ctx.storage.setItem(LAST_BACKUP_KEY, today());
    alert.textContent = "";
  };
  root.append(
    h("section", { class: "card" },
      h("h2", {}, t("hist.backup")),
      h("p", {}, t("hist.backup.text")),
      h("button", { class: "big", "data-action": "backup", onclick: backup }, t("hist.backup.save")),
      h("button", { class: "big secondary", onclick: () => file.click() }, t("hist.backup.restore")),
      file, alert,
    ),
    h("section", { class: "card" }, h("a", { href: "#/setup" }, t("hist.editSetup"))),
  );
};
