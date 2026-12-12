// Everything tariff-specific hangs off a board. A board without `estimate` runs units-only (no rupees, no line).
import { today } from "./engine/dates";
import type { Lang } from "./i18n/languages";
import { computeBill } from "./engine/compute";
import { computeGeneric, linesForTariff, type BillMonths, type Scheme } from "./engine/generic";
import { STATE_TARIFFS, VERIFIED_STATES } from "./tariff/states/index";

/** "kseb" (Kerala, its own tested calculator), "other" (units only), or a state code with a tariff file, e.g. "TG". */
export type BoardId = string;
export type Setup = {
  board: BoardId;
  months: BillMonths;
  phase: "1" | "3";
  connectedLoadW: number;
  bpl: boolean;
  impPerKwh?: number;
  lang: Lang;
  state?: string; // STATES code; absent in data saved before states were added
  lineMonthly?: number; // the household's own limit (e.g. a free-units scheme), used where the board has no lines
  scheme?: boolean; // registered for the state's free-power scheme
};
/** What the screens need from a bill estimate. */
export type Estimate = { total: number; provisional: boolean };
export type Board = {
  id: BoardId;
  live: boolean; // false = figures not yet matched against real bills (shown only in preview mode)
  estimate?: (units: number, setup: Setup, date: string) => Estimate;
  lines?: (months: BillMonths) => number[];
};

const KSEB: Board = {
  id: "kseb",
  live: true,
  estimate: (units, s, date) =>
    computeBill({ billDate: date, months: s.months, units: Math.round(units), phase: s.phase, connectedLoadW: s.connectedLoadW, bpl: s.bpl }),
  // 250/month is the telescopic cliff; the non-telescopic slabs above it also step up.
  lines: (months) => [250, 300, 350, 400, 500].map((x) => x * months),
};
const OTHER: Board = { id: "other", live: true };

export function board(id: BoardId): Board {
  if (id === "kseb") return KSEB;
  const f = STATE_TARIFFS[id];
  if (!f) return OTHER;
  return {
    id,
    live: VERIFIED_STATES.has(id),
    estimate: (units, s, date) =>
      computeGeneric(f, { billDate: date, units: Math.round(units), months: s.months, connectedLoadW: s.connectedLoadW, scheme: !!s.scheme, phase: s.phase, allowance: s.lineMonthly }),
    lines: (months) => linesForTariff(f, today(), months),
  };
}

export const isKnownBoard = (id: unknown): boolean => id === "kseb" || id === "other" || (typeof id === "string" && id in STATE_TARIFFS);

/** Preview mode (open the app once with ?preview) shows unverified states' figures, to compare with real bills. */
export function isPreview(): boolean {
  try {
    return typeof localStorage !== "undefined" && localStorage.getItem("detective.preview") === "1";
  } catch {
    return false;
  }
}

/** The board for a state: Kerala's own, a verified (or previewed) state tariff, else units-only. */
export function boardFor(state: string, preview = isPreview()): BoardId {
  if (state === "KL") return "kseb";
  return STATE_TARIFFS[state] && (VERIFIED_STATES.has(state) || preview) ? state : "other";
}

export const schemeFor = (state: string): Scheme | undefined => STATE_TARIFFS[state]?.scheme;
export const billingMonthsFor = (state: string): BillMonths | undefined => (state === "KL" ? 2 : STATE_TARIFFS[state]?.billingMonths);

/** The board the screens should use: unverified state tariffs act as units-only unless preview mode is on. */
export function activeBoard(s: Setup): Board {
  const b = board(s.board);
  return b.live || isPreview() ? b : OTHER;
}

/** Units lines for this bill: the board's own plus the household's own monthly limit × months, if set. */
export function linesFor(s: Setup): number[] | undefined {
  const b = activeBoard(s);
  const own = b.id === "kseb" ? [] : s.lineMonthly ? [s.lineMonthly * s.months] : [];
  const all = [...new Set([...(b.lines?.(s.months) ?? []), ...own])].sort((x, y) => x - y);
  return all.length ? all : undefined;
}
