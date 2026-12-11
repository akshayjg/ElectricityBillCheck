// Everything tariff-specific hangs off a board. A board without `estimate` runs units-only (no rupees, no line).
import { computeBill, type BillResult } from "./engine/compute";

export type BoardId = "kseb" | "other";
export type Setup = {
  board: BoardId;
  months: 1 | 2;
  phase: "1" | "3";
  connectedLoadW: number;
  bpl: boolean;
  impPerKwh?: number;
  lang: "ml" | "en";
};
export type Board = {
  id: BoardId;
  estimate?: (units: number, setup: Setup, date: string) => BillResult;
  lines?: (months: 1 | 2) => number[];
};

const BOARDS: Record<BoardId, Board> = {
  kseb: {
    id: "kseb",
    estimate: (units, s, date) =>
      computeBill({ billDate: date, months: s.months, units: Math.round(units), phase: s.phase, connectedLoadW: s.connectedLoadW, bpl: s.bpl }),
    // 250/month is the telescopic cliff; the non-telescopic slabs above it also step up.
    lines: (months) => [250, 300, 350, 400, 500].map((x) => x * months),
  },
  other: { id: "other" },
};

export const board = (id: BoardId): Board => BOARDS[id];
