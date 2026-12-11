// Reads KSEB's ready-reckoner tables straight from the circular's text, so tests use the official numbers.
import { readFileSync } from "node:fs";

const text = readFileSync(new URL("../docs/source/KSEB-tariff-circular-2025-2027.txt", import.meta.url), "utf8");

function between(start: string, end: string | null): string {
  const s = text.indexOf(start);
  const e = end ? text.indexOf(end, s) : text.length;
  if (s < 0 || e < 0) throw new Error(`section not found: ${start}`);
  return text.slice(s, e);
}

const F_START = "Annexure- F   (Page 1)";

/** Annexure-F: two-month units → energy ₹ at pre-revised (05.12.2024) and revised (01.04.2025) rates. */
export function annexureF(): { units: number; old: number; rev: number }[] {
  const rows = [...between(F_START, null).matchAll(/(\d+)\s+(\d+\.\d{2})\s+(\d+\.\d{2})/g)].map((m) => ({
    units: +m[1], old: +m[2], rev: +m[3],
  }));
  return rows.sort((a, b) => a.units - b.units);
}

/** Annexure-D (BPL, ≤80 two-month units) and Annexure-E (81–100): units → energy ₹. */
export function annexureBpl(): { units: number; amount: number }[] {
  const d = between("ANNEXURE-D", "ANNEXURE-E");
  const e = between("ANNEXURE-E", F_START);
  const pairs = (s: string) => [...s.matchAll(/(\d+)\s+(\d+\.\d{2})/g)].map((m) => ({ units: +m[1], amount: +m[2] }));
  return [...pairs(d), ...pairs(e)].sort((a, b) => a.units - b.units);
}
