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
