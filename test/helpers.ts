// Shared test helpers.
export function fakeStorage(init: Record<string, string> = {}): Storage {
  const m = new Map(Object.entries(init));
  return {
    get length() { return m.size; },
    clear: () => m.clear(),
    getItem: (k) => m.get(k) ?? null,
    key: (i) => [...m.keys()][i] ?? null,
    removeItem: (k) => void m.delete(k),
    setItem: (k, v) => void m.set(k, String(v)),
  };
}

/** Set form field values by name and fire input/change events. */
export function fill(root: HTMLElement, values: Record<string, string | boolean>) {
  for (const [name, v] of Object.entries(values)) {
    const el = root.querySelector<HTMLInputElement | HTMLSelectElement>(`[name="${name}"]`);
    if (!el) throw new Error(`no field named ${name}`);
    if (el instanceof HTMLInputElement && el.type === "checkbox") el.checked = Boolean(v);
    else el.value = String(v);
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
  }
}

export function click(root: HTMLElement, selector: string) {
  const el = root.querySelector<HTMLElement>(selector);
  if (!el) throw new Error(`nothing matches ${selector}`);
  el.click();
}

import type { BoardId } from "../src/boards";
import type { Store } from "../src/store";

/** KSEB two-month household, cycle from 2026-10-01 @ 10000 to 2026-11-30, with these readings. */
export function storeWith(readings: [string, number][], board: BoardId = "kseb"): Store {
  return {
    version: 1,
    setup: { board, months: 2, phase: "1", connectedLoadW: 3000, bpl: false, lang: "en" },
    cycles: [{ startDate: "2026-10-01", startReading: 10000, expectedEndDate: "2026-11-30", readings: readings.map(([date, kwh]) => ({ date, kwh })) }],
    appliances: [], tests: [], checklist: {},
  };
}

export function seeded(s: Store): Storage {
  return fakeStorage({ "detective.v1": JSON.stringify(s) });
}
