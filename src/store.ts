// Everything the app remembers, kept in localStorage on this phone only.
import { isKnownBoard, type Setup } from "./boards";
import { isLang } from "./i18n/languages-check";
import { addDays, daysBetween } from "./engine/dates";
import type { Cycle, Reading } from "./engine/projection";

export type Store = {
  version: 1;
  setup: Setup | null; // null until first setup
  cycles: Cycle[]; // last = current
  appliances: { name: string; watts: number; hoursPerDay?: number; measuredAt: string }[];
  tests: { kind: "alwaysOn" | "everythingOff" | "mainSwitch"; date: string; watts?: number; flashed?: boolean }[];
  checklist: Record<string, "fine" | "problem" | "skip">;
};

export type AddResult =
  | { ok: true; store: Store; needsConfirm?: "bigJump" }
  | { ok: false; reason: "lower" | "outOfOrder" };

const KEY = "detective.v1";
const BIG_JUMP_PER_DAY = 50;

export const emptyStore = (): Store => ({ version: 1, setup: null, cycles: [], appliances: [], tests: [], checklist: {} });

const isDate = (d: unknown) => typeof d === "string" && /^\d{4}-\d{2}-\d{2}$/.test(d);
const isNum = (n: unknown) => typeof n === "number" && Number.isFinite(n);

function isSetup(x: unknown): boolean {
  const s = x as Setup;
  return !!s && typeof s === "object" && isKnownBoard(s.board) &&
    (s.months === 1 || s.months === 2 || s.months === 3) && (s.phase === "1" || s.phase === "3") &&
    isNum(s.connectedLoadW) && typeof s.bpl === "boolean" && isLang(s.lang);
}

function isCycle(x: unknown): boolean {
  const c = x as Cycle;
  return !!c && typeof c === "object" && isDate(c.startDate) && isNum(c.startReading) && isDate(c.expectedEndDate) &&
    Array.isArray(c.readings) && c.readings.every((r) => !!r && isDate(r.date) && isNum(r.kwh));
}

/** Deep enough that a store which passes can't crash a screen. */
function isStore(x: unknown): x is Store {
  const s = x as Store;
  return (
    !!s && typeof s === "object" && s.version === 1 &&
    (s.setup === null || isSetup(s.setup)) &&
    Array.isArray(s.cycles) && s.cycles.every(isCycle) && (s.setup === null || s.cycles.length > 0) &&
    Array.isArray(s.appliances) && s.appliances.every((a) => !!a && typeof a.name === "string" && isNum(a.watts)) &&
    Array.isArray(s.tests) &&
    !!s.checklist && typeof s.checklist === "object" && !Array.isArray(s.checklist)
  );
}

function parse(text: string | null): Store | null {
  if (!text) return null;
  try {
    const x = JSON.parse(text);
    return isStore(x) ? x : null;
  } catch {
    return null;
  }
}

export function load(storage: Storage): Store {
  const raw = storage.getItem(KEY);
  const s = parse(raw);
  if (s) return s;
  // Keep unreadable data aside instead of letting the next save overwrite it.
  if (raw && storage.getItem(`${KEY}.unreadable`) === null) {
    try { storage.setItem(`${KEY}.unreadable`, raw); } catch { /* storage full: nothing more we can do */ }
  }
  return emptyStore();
}

export function save(storage: Storage, s: Store): { ok: true } | { ok: false; reason: "quota" } {
  try {
    storage.setItem(KEY, JSON.stringify(s));
    return { ok: true };
  } catch {
    return { ok: false, reason: "quota" };
  }
}

/** Digits with at most one decimal point; spaces and commas are ignored. */
export function parseReading(text: string): number | null {
  const t = text.replace(/[\s,]/g, "");
  return /^\d+(\.\d+)?$/.test(t) ? Number(t) : null;
}

export function addReading(s: Store, r: Reading, confirmed = false): AddResult {
  const c = s.cycles.at(-1);
  if (!c) throw new Error("addReading needs a cycle; run setup first");
  if (r.kwh < c.startReading) return { ok: false, reason: "lower" };
  if (r.date <= c.startDate) return { ok: false, reason: "outOfOrder" }; // the start date already has the bill's reading

  const others = c.readings.filter((o) => o.date !== r.date);
  if (others.some((o) => (o.date < r.date && o.kwh > r.kwh) || (o.date > r.date && o.kwh < r.kwh))) {
    return { ok: false, reason: "outOfOrder" };
  }

  const prev = [{ date: c.startDate, kwh: c.startReading }, ...others].filter((o) => o.date < r.date).at(-1)!;
  const perDay = (r.kwh - prev.kwh) / Math.max(1, daysBetween(prev.date, r.date));
  if (!confirmed && perDay > BIG_JUMP_PER_DAY) return { ok: true, store: s, needsConfirm: "bigJump" };

  const readings = [...others, r].sort((a, b) => a.date.localeCompare(b.date));
  return { ok: true, store: { ...s, cycles: [...s.cycles.slice(0, -1), { ...c, readings }] } };
}

export function startCycle(s: Store, startDate: string, startReading: number): Store {
  if (!s.setup) throw new Error("startCycle needs setup");
  const expectedEndDate = addDays(startDate, 30 * s.setup.months);
  return { ...s, cycles: [...s.cycles, { startDate, startReading, expectedEndDate, readings: [] }] };
}

export const exportStore = (s: Store): string => JSON.stringify(s, null, 2);

export function importStore(text: string): { ok: true; store: Store } | { ok: false; reason: "invalid" } {
  const s = parse(text);
  return s ? { ok: true, store: s } : { ok: false, reason: "invalid" };
}
