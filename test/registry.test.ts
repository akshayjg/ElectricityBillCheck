import { expect, test } from "vitest";
import { STATES } from "../src/content/states";
import { STATE_TARIFFS } from "../src/tariff/states/index";

test("every tariff file is a known state, with sources and at least one period", () => {
  const codes = new Set(STATES.map((s) => s.code));
  expect(Object.keys(STATE_TARIFFS)).toContain("TG");
  for (const [code, f] of Object.entries(STATE_TARIFFS)) {
    expect(codes.has(code), code).toBe(true);
    expect(f.periods.length, code).toBeGreaterThan(0);
    expect(f.sources.length, code).toBeGreaterThan(0);
    for (const p of f.periods) {
      expect(p.effectiveFrom <= p.effectiveTo, code).toBe(true);
      expect(p.groups.at(-1)!.maxUnits, `${code}: last group must be open-ended`).toBeNull();
      for (const g of p.groups) expect(g.slabs.at(-1)![0] === null || g.maxUnits !== null, `${code}: open group needs an open slab`).toBe(true);
    }
  }
});
