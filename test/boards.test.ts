import { expect, test } from "vitest";
import { board } from "../src/boards";

test("KSEB estimates rupees and has the 500-unit line for two-month bills", () => {
  const s = { board: "kseb", months: 2, phase: "1", connectedLoadW: 3000, bpl: false, lang: "en" } as const;
  expect(board("kseb").estimate!(500, s, "2026-12-11").total).toBe(3471.5);
  expect(board("kseb").estimate!(499.6, s, "2026-12-11").total).toBe(3471.5);
  expect(board("kseb").lines!(2)).toEqual([500, 600, 700, 800, 1000]);
});

test("other boards are units-only", () => {
  expect(board("other").estimate).toBeUndefined();
  expect(board("other").lines).toBeUndefined();
});

import { boardFor, linesFor } from "../src/boards";
import { STATES } from "../src/content/states";

test("every state and UT is listed once; only Kerala uses the KSEB board", () => {
  expect(STATES).toHaveLength(36);
  expect(new Set(STATES.map((s) => s.code)).size).toBe(36);
  expect(boardFor("KL")).toBe("kseb");
  expect(boardFor("TG")).toBe("other");
});

test("lines: KSEB uses its slabs; other states use the household's own limit, per bill", () => {
  const base = { phase: "1", connectedLoadW: 3000, bpl: false, lang: "en" } as const;
  expect(linesFor({ ...base, board: "kseb", months: 2, lineMonthly: 100 })).toEqual([500, 600, 700, 800, 1000]);
  expect(linesFor({ ...base, board: "other", months: 1, lineMonthly: 200 })).toEqual([200]);
  expect(linesFor({ ...base, board: "other", months: 2, lineMonthly: 300 })).toEqual([600]);
  expect(linesFor({ ...base, board: "other", months: 2 })).toBeUndefined();
});

test("Telangana's board is built but stays off until checked against real bills", () => {
  expect(board("TG").live).toBe(false);
  expect(boardFor("TG")).toBe("other");
  expect(boardFor("TG", true)).toBe("TG"); // preview mode
  expect(board("TG").lines!(1)).toEqual([100, 200]); // category jumps; 200 is also the Gruha Jyothi line
  expect(board("kseb").live).toBe(true);
});

test("an unknown board falls back to units-only", () => {
  expect(board("ZZ").estimate).toBeUndefined();
});

test("the household's own limit adds to a state's lines; Kerala ignores it", () => {
  const base = { phase: "1", connectedLoadW: 3000, bpl: false, lang: "en" } as const;
  expect(linesFor({ ...base, board: "other", months: 1, lineMonthly: 150 })).toEqual([150]);
  expect(linesFor({ ...base, board: "kseb", months: 2, lineMonthly: 150 })).toEqual([500, 600, 700, 800, 1000]);
});
