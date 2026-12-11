// Everything tariff-specific hangs off a board. A board without `estimate` runs units-only (no rupees, no line).
import { computeBill } from "./engine/compute";
import { computeTgBill } from "./engine/tg";

export type BoardId = "kseb" | "tg" | "other";
export type Setup = {
  board: BoardId;
  months: 1 | 2;
  phase: "1" | "3";
  connectedLoadW: number;
  bpl: boolean;
  impPerKwh?: number;
  lang: "ml" | "en";
  state?: string; // STATES code; absent in data saved before states were added
  lineMonthly?: number; // the household's own limit (e.g. a free-units scheme), used where the board has no lines
  gruhaJyothi?: boolean; // Telangana free-power scheme
};
/** What the screens need from a bill estimate. */
export type Estimate = { total: number; provisional: boolean };
export type Board = {
  id: BoardId;
  live: boolean; // rupee figures shown only for live boards (checked against official tables or real bills)
  estimate?: (units: number, setup: Setup, date: string) => Estimate;
  lines?: (months: 1 | 2) => number[];
};

const BOARDS: Record<BoardId, Board> = {
  kseb: {
    id: "kseb",
    live: true,
    estimate: (units, s, date) =>
      computeBill({ billDate: date, months: s.months, units: Math.round(units), phase: s.phase, connectedLoadW: s.connectedLoadW, bpl: s.bpl }),
    // 250/month is the telescopic cliff; the non-telescopic slabs above it also step up.
    lines: (months) => [250, 300, 350, 400, 500].map((x) => x * months),
  },
  tg: {
    id: "tg",
    live: false, // waiting for 5 real Telangana bills to match (docs/expansion-plan.md, Stage B rule 2)
    estimate: (units, s, date) =>
      computeTgBill({ billDate: date, units: Math.round(units), connectedLoadW: s.connectedLoadW, gruhaJyothi: !!s.gruhaJyothi }),
    // category jumps at 100 and 200 (also the Gruha Jyothi line), then the slab steps
    lines: () => [100, 200, 300, 400, 800],
  },
  other: { id: "other", live: true },
};

export const board = (id: BoardId): Board => BOARDS[id];

const STATE_BOARD: Record<string, BoardId> = { KL: "kseb", TG: "tg" };
/** The board for a state, or units-only ("other") until that state's board is live. */
export function boardFor(state: string): BoardId {
  const id = STATE_BOARD[state];
  return id && BOARDS[id].live ? id : "other";
}

/** Units lines for this bill: the board's own slabs, else the household's own monthly limit × months. */
export function linesFor(s: Setup): number[] | undefined {
  const b = board(s.board);
  if (b.lines) return b.lines(s.months);
  return s.lineMonthly ? [s.lineMonthly * s.months] : undefined;
}
