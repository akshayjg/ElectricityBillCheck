import { expect, test } from "vitest";
import {
  addReading, emptyStore, exportStore, importStore, load, parseReading, save, startCycle,
  type AddResult, type Store,
} from "../src/store";
import { fakeStorage } from "./helpers";

const throwingStorage = (name: string): Storage => ({
  ...fakeStorage(),
  setItem: () => { throw new DOMException("full", name); },
});
const withSetup = (months: 1 | 2): Store => ({
  ...emptyStore(),
  setup: { board: "kseb", months, phase: "1", connectedLoadW: 3000, bpl: false, lang: "en" },
});
const withCycle = (start: number) => startCycle(withSetup(2), "2026-10-01", start);
const ok = (r: AddResult): Store => {
  if (!r.ok || r.needsConfirm) throw new Error(`expected a clean add, got ${JSON.stringify(r)}`);
  return r.store;
};

test("load falls back to empty store on corrupt JSON", () => {
  expect(load(fakeStorage({ "detective.v1": "{oops" }))).toEqual(emptyStore());
  expect(load(fakeStorage({ "detective.v1": '{"version":9}' }))).toEqual(emptyStore());
  expect(load(fakeStorage())).toEqual(emptyStore());
});

test("save then load round-trips", () => {
  const st = fakeStorage();
  expect(save(st, withCycle(10000))).toEqual({ ok: true });
  expect(load(st)).toEqual(withCycle(10000));
});

test("save reports quota errors instead of throwing", () => {
  expect(save(throwingStorage("QuotaExceededError"), emptyStore())).toEqual({ ok: false, reason: "quota" });
});

test('parseReading accepts "12,345.6 " and rejects "12a45"', () => {
  expect(parseReading("12,345.6 ")).toBe(12345.6);
  expect(parseReading(" 10 372 ")).toBe(10372);
  expect(parseReading("12a45")).toBeNull();
  expect(parseReading("1.2.3")).toBeNull();
  expect(parseReading("")).toBeNull();
});

test("rejects a reading lower than the start", () => {
  expect(addReading(withCycle(10000), { date: "2026-10-05", kwh: 9990 })).toEqual({ ok: false, reason: "lower" });
});

test("rejects a reading dated before the cycle start", () => {
  expect(addReading(withCycle(10000), { date: "2026-09-20", kwh: 10010 })).toEqual({ ok: false, reason: "outOfOrder" });
});

test("rejects a back-dated reading that is higher than a later one", () => {
  const s = ok(addReading(withCycle(10000), { date: "2026-10-20", kwh: 10200 }));
  expect(addReading(s, { date: "2026-10-10", kwh: 10250 })).toEqual({ ok: false, reason: "outOfOrder" });
});

test("rejects a later reading that is lower than an earlier one", () => {
  const s = ok(addReading(withCycle(10000), { date: "2026-10-20", kwh: 10200 }));
  expect(addReading(s, { date: "2026-10-25", kwh: 10150 })).toEqual({ ok: false, reason: "outOfOrder" });
});

test("same date replaces; readings stay sorted", () => {
  let s = ok(addReading(withCycle(10000), { date: "2026-10-20", kwh: 10200 }));
  s = ok(addReading(s, { date: "2026-10-10", kwh: 10100 }));
  s = ok(addReading(s, { date: "2026-10-20", kwh: 10210 }));
  expect(s.cycles.at(-1)!.readings).toEqual([{ date: "2026-10-10", kwh: 10100 }, { date: "2026-10-20", kwh: 10210 }]);
});

test("more than 50 units/day asks for confirmation and doesn't add yet", () => {
  const r = addReading(withCycle(10000), { date: "2026-10-02", kwh: 10060 });
  expect(r).toMatchObject({ ok: true, needsConfirm: "bigJump" });
  expect(r.ok && r.store.cycles.at(-1)!.readings).toEqual([]);
  const c = addReading(withCycle(10000), { date: "2026-10-02", kwh: 10060 }, true);
  expect(c).not.toHaveProperty("needsConfirm");
  expect(c.ok && c.store.cycles.at(-1)!.readings).toHaveLength(1);
});

test("startCycle sets expected end 60 days later for two-month bills, 30 for monthly", () => {
  expect(startCycle(withSetup(2), "2026-10-01", 10000).cycles.at(-1)!.expectedEndDate).toBe("2026-11-30");
  expect(startCycle(withSetup(1), "2026-10-01", 10000).cycles.at(-1)!.expectedEndDate).toBe("2026-10-31");
});

test("import rejects wrong file and keeps current data", () => {
  expect(importStore('{"hello":1}')).toEqual({ ok: false, reason: "invalid" });
  expect(importStore("not json")).toEqual({ ok: false, reason: "invalid" });
  expect(importStore('{"version":1,"setup":null,"cycles":"x","appliances":[],"tests":[],"checklist":{}}'))
    .toEqual({ ok: false, reason: "invalid" });
  const s = withCycle(10000);
  expect(importStore(exportStore(s))).toEqual({ ok: true, store: s });
});

test("a reading dated on the cycle start date is rejected, not a crash", () => {
  expect(addReading(withCycle(10000), { date: "2026-10-01", kwh: 10005 })).toEqual({ ok: false, reason: "outOfOrder" });
});

test("import rejects a backup whose inside is broken", () => {
  const good = JSON.parse(exportStore(withCycle(10000)));
  const bad = (patch: (s: any) => void) => { const s = structuredClone(good); patch(s); return JSON.stringify(s); };
  expect(importStore(bad((s) => { s.cycles = []; })).ok).toBe(false);
  expect(importStore(bad((s) => { delete s.cycles[0].readings; })).ok).toBe(false);
  expect(importStore(bad((s) => { s.cycles[0].readings = [{ date: "2026-10-05", kwh: "x" }]; })).ok).toBe(false);
  expect(importStore(bad((s) => { s.setup.board = "mars"; })).ok).toBe(false);
  expect(importStore(bad((s) => { s.setup.months = 4; })).ok).toBe(false);
  expect(importStore(JSON.stringify(good)).ok).toBe(true);
});

test("unreadable saved data is kept aside before the app starts fresh", () => {
  const st = fakeStorage({ "detective.v1": "{broken" });
  expect(load(st)).toEqual(emptyStore());
  expect(st.getItem("detective.v1.unreadable")).toBe("{broken");
});

test("a three-month billing setup is valid and its cycle runs 90 days", () => {
  const s3 = startCycle({ ...emptyStore(), setup: { board: "other", months: 3, phase: "1", connectedLoadW: 3000, bpl: false, lang: "en" } }, "2026-10-01", 5000);
  expect(s3.cycles[0].expectedEndDate).toBe("2026-12-30");
  expect(importStore(exportStore(s3)).ok).toBe(true);
});
