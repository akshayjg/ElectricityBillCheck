# Home Electricity Detective (Kerala) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A free, offline installable website (English, with a Malayalam option) that tracks a household's meter readings, warns before the bill crosses KSEB's 500-unit line, measures appliances with the meter's blinking light, and walks people through hidden-drain checks.

**Architecture:** Pure TypeScript logic modules (`src/engine/*`, `src/store.ts`, `src/boards.ts`) are unit-tested and know nothing about the DOM. Thin screen modules (`src/ui/*`) render plain DOM from a single `Store` kept in `localStorage`, with a hash router. The existing tested tariff calculator (`src/engine/compute.ts`) provides rupee figures; with no tariff for a board, the app runs in units-only mode.

**Tech Stack:** TypeScript, Vite, `vite-plugin-pwa`, Vitest (+ `happy-dom` for screen tests), `@fontsource/noto-sans-malayalam`, Cloudflare Pages.

**Spec:** `docs/superpowers/specs/2026-12-11-home-electricity-detective-design.md` (tariff facts: `docs/PLAN.md` §2).

## Global Constraints

- ₹0 running cost: no server code, no API calls, no paid services.
- All user data stays in `localStorage`; nothing is sent anywhere. Analytics only via Cloudflare Web Analytics (no cookies).
- English is the default language, with a Malayalam toggle on every screen; every user-facing string comes from `src/i18n/en.ts` / `src/i18n/ml.ts`.
- **Safety:** the app never tells anyone to open the distribution board, touch wiring or work on the meter. Actions are limited to switching appliances, plugs and the main switch; anything else says "call a licensed electrician".
- Tips and waste figures come only from `src/content/drains.ts`; figures are shown as ranges labelled "typical"; unreviewed figures also carry "being checked".
- No UI framework. Large text, high contrast, thumb-reachable buttons; works on cheap Android Chrome.
- `src/engine/compute.ts` stays unchanged except the provisional-tariff fallback (Task 2).
- Money is computed by `computeBill` only; never re-implement tariff maths elsewhere.
- Dates are local calendar dates as `YYYY-MM-DD` strings; day differences go through `src/engine/dates.ts`.

## Review Focus

1. **Readings entered out of order or back-dated:** a reading must fit between its neighbours by date and value, otherwise it's rejected with "check the number/date" (Task 6 test `rejects a back-dated reading that is higher than a later one`).
2. **Same-day or zero-day data:** no division by zero. With fewer than 1 day elapsed, the projection says "add another reading tomorrow" (Task 3 test `returns null projection when less than one day has passed`).
3. **The meter reader is late (today/last reading is past the expected end date):** no negative days or budgets. Show "reader due: enter your new bill" (Task 3 test `daysLeft is never negative and status is readerDue`).
4. **Broken storage or a wrong backup file:** corrupted `localStorage` JSON, a full quota, or importing a random file must not crash or wipe existing data (Task 6 tests `load falls back to empty store on corrupt JSON` and `import rejects wrong file and keeps current data`).
5. **Typed readings with decimals, spaces or commas** (meters can show `12345.6`): the parser accepts digits, one decimal point, spaces and commas, and units passed to `computeBill` are rounded to whole numbers (Task 6 test `parseReading accepts "12,345.6 " and rejects "12a45"`; Task 3 test `projected units are whole numbers`).

---

## File structure

| File | Responsibility |
|---|---|
| `src/engine/compute.ts` (exists) | tariff calculator; Task 2 adds `tariffForEstimate` |
| `src/tariff/lt1-domestic.ts` (exists) | KSEB rates |
| `src/engine/dates.ts` | `daysBetween`, `addDays`, `today` |
| `src/engine/projection.ts` | units so far, projection, "the line", daily budget, jump detection |
| `src/engine/blink.ts` | watts from flash taps, slow-load ceiling, appliance difference, always-on estimate |
| `src/boards.ts` | board registry: KSEB (rupees + lines) and "Other" (units-only) |
| `src/store.ts` | `Store` type, load/save, readings validation, new cycle, export/import |
| `src/content/drains.ts` | hidden-drain cards + default appliance wattages |
| `src/i18n/{ml,en,index}.ts` | strings and `t()` |
| `src/reminder.ts` | Google Calendar link and `.ics` text |
| `src/ui/main.ts` | app context, hash router, language toggle |
| `src/ui/{setup,home,blink,checklist,history,about}.ts` | one screen each |
| `src/ui/style.css` | all styles |
| `index.html`, `vite.config.ts`, `public/icon.svg` | shell, PWA config, icon source |

Screen module contract (used by Tasks 10–14):
```ts
export type AppContext = {
  store: Store;
  save(next: Store): void;          // persists and re-renders
  t(key: string, vars?: Record<string, string | number>): string;
  go(route: string): void;          // e.g. go("#/home")
};
export function render(root: HTMLElement, ctx: AppContext): void;
```

---

### Task 1: Project shell, PWA and font

**Files:**
- Modify: `package.json`, `tsconfig.json`
- Create: `index.html`, `vite.config.ts`, `public/icon.svg`, `src/ui/main.ts` (placeholder), `src/ui/style.css`, `test/shell.test.ts`

**Interfaces:**
- Produces: `npm run dev`, `npm run build`, `npm test`, `npm run typecheck` all working; a page at `/` that shows a heading.

- [ ] **Step 1:** `git init` and first commit of the existing files (only if the owner has agreed to git; otherwise skip every commit step in this plan).
- [ ] **Step 2:** Install: `npm i -D vite vite-plugin-pwa @vite-pwa/assets-generator happy-dom` and `npm i @fontsource/noto-sans-malayalam`. Add scripts `"dev": "vite"`, `"build": "tsc --noEmit && vite build"`, `"preview": "vite preview"`, `"icons": "pwa-assets-generator --preset minimal-2023 public/icon.svg"`. Add `"DOM"` to `lib` in `tsconfig.json`.
- [ ] **Step 3: Write the failing test** `test/shell.test.ts`:
```ts
// @vitest-environment happy-dom
test("index.html declares Malayalam and loads main.ts", () => {
  const html = readFileSync("index.html", "utf8");
  expect(html).toMatch(/<html lang="en">/);
  expect(html).toMatch(/src="\/src\/ui\/main\.ts"/);
});
```
- [ ] **Step 4:** Run `npx vitest run test/shell.test.ts`. Expected: FAIL (no index.html).
- [ ] **Step 5:** Create `index.html` (`lang="en"`, viewport meta, `<div id="app">`, `<script type="module" src="/src/ui/main.ts">`); `src/ui/main.ts` imports `@fontsource/noto-sans-malayalam` and `./style.css` and writes a heading into `#app`; `public/icon.svg` (a simple lightning bolt on a solid circle); run `npm run icons`. `vite.config.ts` uses `VitePWA({ registerType: "autoUpdate", manifest: { name: "Electricity Detective", short_name: "Detective", lang: "en", theme_color: "#0b5d3b", background_color: "#ffffff", display: "standalone", icons: [the generated 192/512/maskable PNGs] } })`.
- [ ] **Step 6:** Run `npm test && npm run build`. Expected: all tests PASS; `dist/` contains `manifest.webmanifest` and `sw.js`.
- [ ] **Step 7:** Commit: `chore: vite + pwa shell`.

### Task 2: Provisional tariff after 31.03.2027

**Files:**
- Modify: `src/engine/compute.ts`
- Test: `test/compute.test.ts`

**Interfaces:**
- Produces: `tariffForEstimate(date: string): { tariff: Tariff; provisional: boolean }`; `BillResult` gains `provisional: boolean`; `computeBill` uses `tariffForEstimate`. `tariffFor` keeps throwing (existing tests stay).

- [ ] **Step 1: Write the failing tests**
```ts
test("after the last known tariff, estimates use the latest rates marked provisional", () => {
  expect(tariffForEstimate("2027-05-01")).toMatchObject({ provisional: true, tariff: { effectiveFrom: "2025-04-01" } });
  expect(tariffForEstimate("2026-12-11").provisional).toBe(false);
  expect(() => tariffForEstimate("2024-12-04")).toThrow(/no tariff/i);
  const b = computeBill({ billDate: "2027-05-01", months: 2, units: 500, phase: "1", connectedLoadW: 3000 });
  expect([b.total, b.provisional]).toEqual([3471.5, true]);
});
```
- [ ] **Step 2:** Run `npx vitest run test/compute.test.ts`. Expected: FAIL ("tariffForEstimate is not a function").
- [ ] **Step 3:** Implement: dates after the latest `effectiveTo` return the latest tariff with `provisional: true`; dates before the earliest still throw.
- [ ] **Step 4:** Run `npm test`. Expected: all PASS (the 22 existing tests included).
- [ ] **Step 5:** Commit: `feat: provisional estimate after known tariff`.

### Task 3: Dates, projection, the line, jump alert

**Files:**
- Create: `src/engine/dates.ts`, `src/engine/projection.ts`
- Test: `test/projection.test.ts`

**Interfaces:**
- Produces:
```ts
// dates.ts
daysBetween(a: string, b: string): number   // whole days, b − a, via Date.UTC on the parts
addDays(d: string, n: number): string
today(): string                              // local date
// projection.ts
type Reading = { date: string; kwh: number };
type Cycle = { startDate: string; startReading: number; expectedEndDate: string; readings: Reading[] };
type Projection = { unitsSoFar: number; daysElapsed: number; daysLeft: number; perDay: number; projected: number;
                    status: "ok" | "readerDue" };
project(c: Cycle): Projection | null
type Line = { target: number; budgetPerDay: number; savePerDay: number };
lineFor(p: Projection, lines: number[]): Line | null
type Jump = { from: number; to: number; sinceDate: string };
detectJump(c: Cycle): Jump | null
hoursLess(savePerDay: number, watts: number): number
```

Rules the tests pin (from spec §5.2–5.3):
- `unitsSoFar` = last reading − `startReading`; `daysElapsed` = days from `startDate` to last reading date; `daysLeft` = max(0, days from last reading to `expectedEndDate`); `status` = `"readerDue"` when that difference is ≤ 0.
- With 1–2 readings, `perDay` = `unitsSoFar / daysElapsed`. With 3+ readings: `perDay` = ½ × overall + ½ × recent, where recent = rate from the earliest reading dated within the 7 days before the latest one (excluding the latest) to the latest; if none is in that window, the previous reading. One-sentence explanation for the UI: "half your average so far, half your last week".
- `projected` = `Math.round(unitsSoFar + perDay × daysLeft)`.
- `lineFor`: `target` = the smallest `c` in `lines` with `unitsSoFar < c < projected`; none → `null`. `budgetPerDay` = (target − unitsSoFar) / daysLeft; `savePerDay` = (projected − target) / daysLeft. `daysLeft` 0 → `null`.
- `detectJump`: intervals between consecutive points (start, then readings). `to` = rate of the last interval; `from` = rate over all earlier intervals together. Jump when there are ≥2 intervals, `to ≥ 1.5 × from` and `to − from ≥ 2`.

- [ ] **Step 1: Write the failing tests** (fixture: start `2026-10-01` @ 10000, `expectedEndDate` `2026-11-30`):
```ts
test("two readings: straight average → 558 projected, line 500, budget 6.4/day", () => {
  const c = cyc([["2026-10-21", 10200], ["2026-11-10", 10372]]);
  const p = project(c)!;
  expect(p).toMatchObject({ unitsSoFar: 372, daysElapsed: 40, daysLeft: 20, projected: 558, status: "ok" });
  expect(lineFor(p, [500, 600, 700, 800, 1000])).toEqual({ target: 500, budgetPerDay: 6.4, savePerDay: 2.9 });
});
test("three readings: half average, half last week → 585", () => {
  expect(project(cyc([["2026-10-21", 10200], ["2026-11-04", 10300], ["2026-11-10", 10372]]))!.projected).toBe(585);
});
test("already over 500: next line that still matters is 600", () => {
  const p = { unitsSoFar: 520, daysElapsed: 45, daysLeft: 15, perDay: 8, projected: 640, status: "ok" as const };
  expect(lineFor(p, [500, 600, 700, 800, 1000])!.target).toBe(600);
});
test("returns null projection when less than one day has passed", () => {
  expect(project(cyc([["2026-10-01", 10010]]))).toBeNull();
});
test("daysLeft is never negative and status is readerDue", () => {
  const p = project(cyc([["2026-12-05", 10600]]))!;
  expect([p.daysLeft, p.status]).toEqual([0, "readerDue"]);
  expect(lineFor(p, [500])).toBeNull();
});
test("projected units are whole numbers", () => {
  expect(Number.isInteger(project(cyc([["2026-10-08", 10070.4]]))!.projected)).toBe(true);
});
test("jump: 15/day after ~8.8/day is flagged; 12/day is not", () => {
  expect(detectJump(cyc([["2026-10-21", 10200], ["2026-11-04", 10300], ["2026-11-10", 10390]])))
    .toMatchObject({ to: 15, sinceDate: "2026-11-04" });
  expect(detectJump(cyc([["2026-10-21", 10200], ["2026-11-04", 10300], ["2026-11-10", 10372]]))).toBeNull();
});
test("hoursLess: 2.9 units/day of a 1300 W AC ≈ 2.2 h", () => {
  expect(hoursLess(2.9, 1300)).toBeCloseTo(2.23, 2);
});
test("daysBetween/addDays across month ends", () => {
  expect(daysBetween("2026-10-01", "2026-11-30")).toBe(60);
  expect(addDays("2026-12-31", 60)).toBe("2027-03-01");
});
```
Round `budgetPerDay`/`savePerDay` to 1 decimal in `lineFor`.
- [ ] **Step 2:** Run `npx vitest run test/projection.test.ts`. Expected: FAIL (module missing).
- [ ] **Step 3:** Implement the signatures above in `dates.ts` and `projection.ts`.
- [ ] **Step 4:** Run `npm test`. Expected: all PASS.
- [ ] **Step 5:** Commit: `feat: projection, line and jump detection`.

### Task 4: Blink maths

**Files:**
- Create: `src/engine/blink.ts`
- Test: `test/blink.test.ts`

**Interfaces:**
- Produces:
```ts
type BlinkResult = { status: "needMore" } | { status: "ok"; watts: number };
wattsFromTaps(tapTimesMs: number[], impPerKwh: number): BlinkResult  // needs ≥4 intervals AND ≥30 s span
slowLoadCeiling(impPerKwh: number, secondsWithoutFlash: number): number // "under X W"
applianceWatts(offWatts: number, onWatts: number): number              // max(0, on − off)
alwaysOnEstimate(measuredWatts: number): { watts: number; high: boolean } // + 55 W fridge midpoint; high if > 150
```
- [ ] **Step 1: Write the failing tests**
```ts
test("5 taps 7.5 s apart on a 3200 meter = 150 W", () => {
  expect(wattsFromTaps([0, 7500, 15000, 22500, 30000], 3200)).toEqual({ status: "ok", watts: 150 });
});
test("needs at least 4 intervals and 30 seconds", () => {
  expect(wattsFromTaps([0, 10000, 20000, 30000], 3200).status).toBe("needMore");
  expect(wattsFromTaps([0, 4000, 8000, 12000, 16000, 20000], 3200).status).toBe("needMore");
});
test("no flash for 60 s on a 3200 meter means under ~19 W", () => {
  expect(slowLoadCeiling(3200, 60)).toBeCloseTo(18.75);
});
test("appliance = on − off, never negative", () => {
  expect(applianceWatts(120, 1420)).toBe(1300);
  expect(applianceWatts(200, 150)).toBe(0);
});
test("always-on adds the fridge back and flags above 150 W", () => {
  expect(alwaysOnEstimate(60)).toEqual({ watts: 115, high: false });
  expect(alwaysOnEstimate(120)).toEqual({ watts: 175, high: true });
});
```
Round watts to whole numbers.
- [ ] **Step 2:** Run `npx vitest run test/blink.test.ts`. Expected: FAIL.
- [ ] **Step 3:** Implement. Watts = 3,600,000 × intervals ÷ (imp × span seconds).
- [ ] **Step 4:** Run `npm test`. Expected: PASS.
- [ ] **Step 5:** Commit: `feat: blink test maths`.

### Task 5: Boards and units-only mode

**Files:**
- Create: `src/boards.ts`
- Test: `test/boards.test.ts`

**Interfaces:**
- Consumes: `computeBill`, `BillResult` (Task 2).
- Produces:
```ts
type BoardId = "kseb" | "other";
type Setup = { board: BoardId; months: 1 | 2; phase: "1" | "3"; connectedLoadW: number; bpl: boolean; impPerKwh?: number; lang: "ml" | "en" };
type Board = { id: BoardId; estimate?: (units: number, setup: Setup, date: string) => BillResult; lines?: (months: 1 | 2) => number[] };
board(id: BoardId): Board
```
KSEB: `estimate` calls `computeBill({ billDate: date, months, units: Math.round(units), phase, connectedLoadW, bpl })`; `lines` = `[250, 300, 350, 400, 500].map(x => x * months)` (the non-telescopic cut-offs, which also step up). "Other": no `estimate`, no `lines`.

- [ ] **Step 1: Write the failing tests**
```ts
test("KSEB estimates rupees and has the 500-unit line for two-month bills", () => {
  const s = { board: "kseb", months: 2, phase: "1", connectedLoadW: 3000, bpl: false, lang: "ml" } as const;
  expect(board("kseb").estimate!(500, s, "2026-12-11").total).toBe(3471.5);
  expect(board("kseb").lines!(2)).toEqual([500, 600, 700, 800, 1000]);
});
test("other boards are units-only", () => {
  expect(board("other").estimate).toBeUndefined();
  expect(board("other").lines).toBeUndefined();
});
```
- [ ] **Step 2:** Run `npx vitest run test/boards.test.ts`. Expected: FAIL.
- [ ] **Step 3:** Implement.
- [ ] **Step 4:** Run `npm test`. Expected: PASS.
- [ ] **Step 5:** Commit: `feat: board registry with units-only mode`.

### Task 6: Store, readings, backup

**Files:**
- Create: `src/store.ts`
- Test: `test/store.test.ts`

**Interfaces:**
- Consumes: `Setup` (Task 5), `Cycle`, `Reading` (Task 3), `addDays` (Task 3).
- Produces:
```ts
type Store = {
  version: 1;
  setup: Setup | null;                       // null until first setup
  cycles: Cycle[];                           // last = current
  appliances: { name: string; watts: number; hoursPerDay?: number; measuredAt: string }[];
  tests: { kind: "alwaysOn" | "everythingOff" | "mainSwitch"; date: string; watts?: number; flashed?: boolean }[];
  checklist: Record<string, "fine" | "problem" | "skip">;
};
emptyStore(): Store
load(storage: Storage): Store              // corrupt/missing → emptyStore()
save(storage: Storage, s: Store): { ok: true } | { ok: false; reason: "quota" }
parseReading(text: string): number | null  // digits, one ".", spaces/commas ignored
type AddResult = { ok: true; store: Store; needsConfirm?: "bigJump" } | { ok: false; reason: "lower" | "outOfOrder" };
addReading(s: Store, r: Reading, confirmed?: boolean): AddResult
startCycle(s: Store, startDate: string, startReading: number): Store // expectedEndDate = startDate + 30 × months
exportStore(s: Store): string              // JSON
importStore(text: string): { ok: true; store: Store } | { ok: false; reason: "invalid" }
```
Rules: a reading equal-dated to an existing one replaces it; a reading must be ≥ every earlier-dated value and ≤ every later-dated value (else `outOfOrder`); lower than the cycle's start reading → `lower`; more than 50 units/day since the previous point → `needsConfirm: "bigJump"` unless `confirmed`. The storage key is `"detective.v1"`.

- [ ] **Step 1: Write the failing tests** (a Map-backed `Storage` fake in the test file):
```ts
test("load falls back to empty store on corrupt JSON", () => {
  const st = fakeStorage({ "detective.v1": "{oops" });
  expect(load(st)).toEqual(emptyStore());
});
test("save reports quota errors instead of throwing", () => {
  expect(save(throwingStorage("QuotaExceededError"), emptyStore())).toEqual({ ok: false, reason: "quota" });
});
test('parseReading accepts "12,345.6 " and rejects "12a45"', () => {
  expect(parseReading("12,345.6 ")).toBe(12345.6);
  expect(parseReading("12a45")).toBeNull();
  expect(parseReading("")).toBeNull();
});
test("rejects a reading lower than the start", () => {
  expect(addReading(withCycle(10000), { date: "2026-10-05", kwh: 9990 })).toEqual({ ok: false, reason: "lower" });
});
test("rejects a back-dated reading that is higher than a later one", () => {
  const s = ok(addReading(withCycle(10000), { date: "2026-10-20", kwh: 10200 }));
  expect(addReading(s, { date: "2026-10-10", kwh: 10250 })).toEqual({ ok: false, reason: "outOfOrder" });
});
test("same date replaces; readings stay sorted", () => {
  let s = ok(addReading(withCycle(10000), { date: "2026-10-20", kwh: 10200 }));
  s = ok(addReading(s, { date: "2026-10-10", kwh: 10100 }));
  s = ok(addReading(s, { date: "2026-10-20", kwh: 10210 }));
  expect(s.cycles.at(-1)!.readings).toEqual([{ date: "2026-10-10", kwh: 10100 }, { date: "2026-10-20", kwh: 10210 }]);
});
test("more than 50 units/day asks for confirmation", () => {
  expect(addReading(withCycle(10000), { date: "2026-10-02", kwh: 10060 })).toMatchObject({ ok: true, needsConfirm: "bigJump" });
  expect(addReading(withCycle(10000), { date: "2026-10-02", kwh: 10060 }, true)).not.toHaveProperty("needsConfirm");
});
test("startCycle sets expected end 60 days later for two-month bills", () => {
  expect(startCycle(withSetup(2), "2026-10-01", 10000).cycles.at(-1)!.expectedEndDate).toBe("2026-11-30");
});
test("import rejects wrong file and keeps current data", () => {
  expect(importStore('{"hello":1}')).toEqual({ ok: false, reason: "invalid" });
  expect(importStore("not json")).toEqual({ ok: false, reason: "invalid" });
  const s = withCycle(10000);
  expect(importStore(exportStore(s))).toEqual({ ok: true, store: s });
});
```
`withCycle(start)` = a store with a KSEB two-month setup and a cycle starting `2026-10-01`. When `addReading` returns `needsConfirm`, the reading is not added yet.
- [ ] **Step 2:** Run `npx vitest run test/store.test.ts`. Expected: FAIL.
- [ ] **Step 3:** Implement. `importStore` checks `version === 1` and the top-level keys/types before accepting.
- [ ] **Step 4:** Run `npm test`. Expected: PASS.
- [ ] **Step 5:** Commit: `feat: local store with validation and backup`.

### Task 7: Drain cards and appliance defaults

**Files:**
- Create: `src/content/drains.ts`
- Test: `test/drains.test.ts`

**Interfaces:**
- Produces:
```ts
type Text = { ml: string; en: string };
type DrainCard = { id: string; name: Text; why: Text; check: Text; fix: Text;
  unitsPerDay: [number, number]; alwaysOn: boolean; needsElectrician: boolean; reviewed: boolean };
DRAINS: DrainCard[]
APPLIANCE_DEFAULTS: { id: string; name: Text; watts: number }[]   // includes { id: "ac15", watts: 1300 }
orderDrains(cards: DrainCard[], alwaysOnHigh: boolean): DrainCard[] // alwaysOn first if high, then by unitsPerDay max desc
```
Cards, ids fixed: `inverter`, `pump`, `fridge`, `geyser`, `leakage`, `standby`, `fans`, `lights`, `ac`, `outdoor`, `daytime` (the "shift pump, washing and ironing to daytime" card for ToD homes). Content per spec §5.5 table; every card `reviewed: false` until the electrician review. Malayalam drafts are marked for native review in a top comment.

- [ ] **Step 1: Write the failing tests**
```ts
test("all eleven cards exist with both languages filled", () => {
  expect(DRAINS.map((d) => d.id)).toEqual(["inverter","pump","fridge","geyser","leakage","standby","fans","lights","ac","outdoor","daytime"]);
  for (const d of DRAINS) for (const f of ["name","why","check","fix"] as const) {
    expect(d[f].ml.trim()).not.toBe(""); expect(d[f].en.trim()).not.toBe("");
  }
});
test("checks never send people into the board or wiring", () => {
  for (const d of DRAINS) expect(d.check.en).not.toMatch(/open (the )?(board|panel|db)|touch (the )?wir|remove (the )?cover/i);
});
test("leakage needs an electrician", () => {
  expect(DRAINS.find((d) => d.id === "leakage")!.needsElectrician).toBe(true);
});
test("always-on causes come first when the always-on test was high", () => {
  const ids = orderDrains(DRAINS, true).map((d) => d.id);
  const firstNonAlwaysOn = ids.findIndex((id) => !DRAINS.find((d) => d.id === id)!.alwaysOn);
  expect(ids.slice(firstNonAlwaysOn).every((id) => !DRAINS.find((d) => d.id === id)!.alwaysOn)).toBe(true);
});
```
- [ ] **Step 2:** Run `npx vitest run test/drains.test.ts`. Expected: FAIL.
- [ ] **Step 3:** Write the content and `orderDrains`.
- [ ] **Step 4:** Run `npm test`. Expected: PASS.
- [ ] **Step 5:** Commit: `feat: hidden-drain cards`.

### Task 8: Strings and language

**Files:**
- Create: `src/i18n/ml.ts`, `src/i18n/en.ts`, `src/i18n/index.ts`
- Test: `test/i18n.test.ts`

**Interfaces:**
- Produces: `makeT(lang: "ml" | "en"): (key: string, vars?: Record<string, string | number>) => string`. `{name}` placeholders are filled from `vars`. A missing key returns the English string, and failing that, the key itself. Rupees are formatted `₹4,700` (en-IN grouping) via `formatRupees(n: number): string`.
- [ ] **Step 1: Write the failing tests**
```ts
test("ml and en have exactly the same keys", () => {
  expect(Object.keys(ml).sort()).toEqual(Object.keys(en).sort());
});
test("placeholders are filled", () => {
  expect(makeT("en")("home.budget", { n: 6.4 })).toContain("6.4");
});
test("rupees use Indian grouping", () => {
  expect(formatRupees(123456.5)).toBe("₹1,23,457");
});
```
- [ ] **Step 2:** Run `npx vitest run test/i18n.test.ts`. Expected: FAIL.
- [ ] **Step 3:** Implement; add keys as screens need them (Tasks 10–14 extend both files together; the parity test keeps them in step).
- [ ] **Step 4:** Run `npm test`. Expected: PASS.
- [ ] **Step 5:** Commit: `feat: i18n`.

### Task 9: Reminder links

**Files:**
- Create: `src/reminder.ts`
- Test: `test/reminder.test.ts`

**Interfaces:**
- Produces: `googleCalendarUrl(title: string, details: string, startDate: string): string`, `icsText(title: string, details: string, startDate: string): string`, `isAndroid(ua: string): boolean`.
- [ ] **Step 1: Write the failing tests**
```ts
test("Google Calendar link repeats every 3 days", () => {
  const u = new URL(googleCalendarUrl("Check meter", "https://x", "2026-12-12"));
  expect(u.origin + u.pathname).toBe("https://calendar.google.com/calendar/render");
  expect(u.searchParams.get("action")).toBe("TEMPLATE");
  expect(u.searchParams.get("recur")).toBe("RRULE:FREQ=DAILY;INTERVAL=3");
  expect(u.searchParams.get("dates")).toBe("20261212/20261213");
});
test(".ics has the same rule", () => {
  expect(icsText("Check meter", "https://x", "2026-12-12")).toMatch(/RRULE:FREQ=DAILY;INTERVAL=3/);
});
test("detects Android", () => {
  expect(isAndroid("Mozilla/5.0 (Linux; Android 13)")).toBe(true);
});
```
- [ ] **Step 2:** Run `npx vitest run test/reminder.test.ts`. Expected: FAIL.
- [ ] **Step 3:** Implement (all-day event; `.ics` with `\r\n` line ends, `VCALENDAR`/`VEVENT`, a `UID`).
- [ ] **Step 4:** Run `npm test`. Expected: PASS.
- [ ] **Step 5:** Commit: `feat: reminder links`.

### Task 10: App shell, router and setup screen

**Files:**
- Modify: `src/ui/main.ts`, `src/ui/style.css`, `src/i18n/*.ts`
- Create: `src/ui/setup.ts`
- Test: `test/ui-setup.test.ts`

**Interfaces:**
- Consumes: `load`, `save`, `startCycle` (Task 6), `makeT` (Task 8).
- Produces: `AppContext` (contract above), `mount(root: HTMLElement, storage: Storage): void` exported from `main.ts` (the module calls it with `#app` and `localStorage`). Routes: `#/setup`, `#/home`, `#/blink`, `#/checklist`, `#/history`, `#/about`. With `setup === null` every route goes to `#/setup`. A header has the language toggle (en ↔ ml, default `en`; held in memory on the setup screen, then saved in `setup.lang`) and a bottom nav with the five main routes.

Setup fields (spec §5.1, each with a "where to find it" hint): board (Kerala KSEB / other state: units only), last meter reading on the bill, its date, billing every 2 months/monthly, phase, connected load (default 3000), BPL card. Saving creates the setup and calls `startCycle`. A failed `save` (quota) shows a message and keeps the screen.

- [ ] **Step 1: Write the failing test** (happy-dom):
```ts
// @vitest-environment happy-dom
test("first visit shows setup; saving it lands on home with a cycle", () => {
  const st = fakeStorage({}); const root = document.createElement("div");
  location.hash = "#/home"; mount(root, st);
  expect(location.hash).toBe("#/setup");
  fill(root, { reading: "10000", date: "2026-10-01", months: "2", phase: "1", load: "3000", board: "kseb" });
  click(root, "[data-action=save-setup]");
  expect(location.hash).toBe("#/home");
  expect(load(st).cycles).toHaveLength(1);
});
```
- [ ] **Step 2:** Run `npx vitest run test/ui-setup.test.ts`. Expected: FAIL.
- [ ] **Step 3:** Implement shell, router, toggle, nav and setup screen.
- [ ] **Step 4:** Run `npm test`, then `npm run dev` and check on a phone-sized viewport that Malayalam renders in Noto Sans Malayalam.
- [ ] **Step 5:** Commit: `feat: app shell and setup`.

### Task 11: Home screen: readings, warning, jump, chart

**Files:**
- Create: `src/ui/home.ts`
- Modify: `src/i18n/*.ts`, `src/ui/style.css`
- Test: `test/ui-home.test.ts`

**Interfaces:**
- Consumes: `project`, `lineFor`, `detectJump`, `hoursLess` (Task 3), `board` (Task 5), `addReading`, `parseReading`, `startCycle` (Task 6), `orderDrains`/`APPLIANCE_DEFAULTS` (Task 7), `googleCalendarUrl`/`icsText`/`isAndroid` (Task 9), `formatRupees` (Task 8).

Shows, top to bottom (spec §5.2, mockup there):
1. Units so far, day X of N, "reader expected ~date" (editable: tap to change `expectedEndDate`).
2. Projection with the one-sentence method; `null` → "add another reading tomorrow"; `readerDue` → "reader due: enter your new bill" + button to start a new cycle.
3. KSEB only: "Bill ≈ ₹X" via `board.estimate(projected, setup, expectedEndDate)`, with "(energy + fixed + duty; meter rent and fuel surcharge extra)", and "provisional: new KSEB rates expected from April 2027" when `provisional`. If `lineFor` returns a line: the saving (estimate at projected − estimate at target), the daily budget, and hours less of the biggest saved appliance (default `ac15`, 1300 W). Over the line, the ToD note (spec §5.2).
4. Jump alert (spec §5.3 wording) with links to the pump/inverter/fridge cards and the always-on test.
5. "+ Add reading": number input (`inputmode="decimal"`) + date (default today). Errors: `lower`/`outOfOrder` → "check the number/date"; `bigJump` → confirm dialog.
6. Inline SVG bar chart of units/day per interval.
7. "Remind me": Google Calendar link on Android, `.ics` download elsewhere.

Units-only boards hide items 3's rupee parts and the line.

- [ ] **Step 1: Write the failing tests** (happy-dom, store fixture = Task 3's two-reading cycle, KSEB two-month):
```ts
test("shows projection, rupee estimate and the 6.4/day budget", () => {
  const text = renderHome(storeWith([["2026-10-21", 10200], ["2026-11-10", 10372]]), "en");
  expect(text).toContain("558"); expect(text).toContain("6.4"); expect(text).toContain("₹1,112");
});
test("units-only board shows no rupees", () => {
  expect(renderHome(storeWith([["2026-10-21", 10200], ["2026-11-10", 10372]], "other"), "en")).not.toContain("₹");
});
test("reader due offers a new cycle", () => {
  expect(renderHome(storeWith([["2026-12-05", 10600]]), "en")).toContain("new bill");
});
```
(₹1,112 = `computeBill` total at 558 units, ₹4,583.15, minus at 500 units, ₹3,471.50.)
- [ ] **Step 2:** Run `npx vitest run test/ui-home.test.ts`. Expected: FAIL.
- [ ] **Step 3:** Implement.
- [ ] **Step 4:** Run `npm test`; manual check in `npm run dev` that adding a reading updates the screen and survives a reload.
- [ ] **Step 5:** Commit: `feat: home screen`.

### Task 12: Blink test screens

**Files:**
- Create: `src/ui/blink.ts`
- Modify: `src/i18n/*.ts`
- Test: `test/ui-blink.test.ts`

**Interfaces:**
- Consumes: `wattsFromTaps`, `slowLoadCeiling`, `applianceWatts`, `alwaysOnEstimate` (Task 4), `Store.appliances`/`tests` (Task 6), `orderDrains` (Task 7).

Four flows (spec §5.4), each a step list with one big tap button:
- **First use:** ask for imp/kWh ("printed on your meter, often 3200 or 1600"), save to `setup.impPerKwh`.
- **Measure an appliance:** fridge-off instruction → measure "off" → switch the appliance on → measure "on" → name it (pick from `APPLIANCE_DEFAULTS` or type) → save `{ name, watts: applianceWatts(off, on) }`, optional hours/day → show "≈ ₹X/month at your hours" (KSEB only, marginal: estimate(projected + extra units) − estimate(projected)).
- **Always-on test:** instructions → measure → `alwaysOnEstimate` → if `high`, button to the checklist ordered with `orderDrains(DRAINS, true)`; save to `tests`.
- **Everything-off test (main switch ON):** instructions → 5-minute countdown → "did the light flash?" → yes: electrician message; save. **Main-switch test (main switch OFF):** instructions incl. "your inverter powering the house doesn't affect the meter" → watch → yes: "contact your KSEB section office"; save.
- While measuring: the tap button shows a count and elapsed seconds; `needMore` → "keep tapping"; no flash for 60 s → "under ~N W" via `slowLoadCeiling`.

- [ ] **Step 1: Write the failing tests**
```ts
test("taps 7.5 s apart show 150 W and save the appliance difference", () => {
  const ctx = blinkCtx({ impPerKwh: 3200 });
  measure(ctx, [0, 7500, 15000, 22500, 30000]);            // off: 150 W
  measure(ctx, [0, 2500, 5000, 7500, 10000, 12500, 15000, 17500, 20000, 22500, 25000, 27500, 30000]); // on
  nameAppliance(ctx, "Pump");
  expect(ctx.saved().appliances[0]).toMatchObject({ name: "Pump", watts: 300 });
});
test("everything-off flash shows the electrician message", () => {
  expect(runEverythingOff(blinkCtx({ impPerKwh: 3200 }), true)).toMatch(/licensed electrician/i);
});
```
(On: 12 intervals in 30 s → 450 W; 450 − 150 = 300.)
- [ ] **Step 2:** Run `npx vitest run test/ui-blink.test.ts`. Expected: FAIL.
- [ ] **Step 3:** Implement; inject the clock (`now(): number`) into the flow so tests control tap times.
- [ ] **Step 4:** Run `npm test`.
- [ ] **Step 5:** Commit: `feat: blink tests`.

### Task 13: Checklist screen

**Files:**
- Create: `src/ui/checklist.ts`
- Modify: `src/i18n/*.ts`
- Test: `test/ui-checklist.test.ts`

**Interfaces:**
- Consumes: `DRAINS`, `orderDrains` (Task 7), `board` (Task 5), `project` (Task 3), `Store.checklist` (Task 6).

Each card: name, why, the safe check, "typical {min}–{max} units/day" (+ "being checked" while `reviewed` is false), KSEB rupee impact = estimate(projected + max × daysLeft) − estimate(projected), plus "this alone could push you over {line}" when it crosses a line; the fix; an electrician badge; and three buttons (fine / found a problem / skip) saved to `checklist[id]`. Order: `orderDrains(DRAINS, latest alwaysOn test high)`.

- [ ] **Step 1: Write the failing tests**
```ts
test("marks a card and keeps it after reload", () => {
  const st = fakeStorage(seed()); const root = renderChecklist(st, "en");
  click(root, '[data-card=pump] [data-mark=problem]');
  expect(load(st).checklist.pump).toBe("problem");
});
test("unreviewed ranges say they are being checked", () => {
  expect(renderChecklist(fakeStorage(seed()), "en").textContent).toMatch(/being checked/i);
});
```
- [ ] **Step 2:** Run `npx vitest run test/ui-checklist.test.ts`. Expected: FAIL.
- [ ] **Step 3:** Implement.
- [ ] **Step 4:** Run `npm test`.
- [ ] **Step 5:** Commit: `feat: drain checklist`.

### Task 14: History, backup, tariff facts

**Files:**
- Create: `src/ui/history.ts`, `src/ui/about.ts`
- Modify: `src/i18n/*.ts`
- Test: `test/ui-history.test.ts`

**Interfaces:**
- Consumes: `exportStore`, `importStore`, `startCycle` (Task 6), `project` (Task 3).

History: past cycles (start date, units, projected vs actual where the next cycle's start reading gives the actual), appliances list (delete), tests list. Backup: "Save backup" downloads `detective-backup-YYYY-MM-DD.json`; "Restore" reads a file through `importStore`, asks before replacing, and on `invalid` shows "this isn't a backup file" and changes nothing. Saving a backup writes today's date to `localStorage` key `detective.lastBackup`. Home shows a "save a backup" nudge when that date is missing or earlier than the current cycle's `startDate`.
About: "how your bill is calculated": telescopic vs flat, the 500-unit cliff with the 500 vs 501 example (₹3,471.50 vs ₹4,159.93), duty 10%, from `docs/PLAN.md` §2; plus the privacy line "your data never leaves this phone".

- [ ] **Step 1: Write the failing tests**
```ts
test("restoring a non-backup file changes nothing", async () => {
  const st = fakeStorage(seed()); const before = load(st);
  await restore(st, new File(["hello"], "x.json"));
  expect(load(st)).toEqual(before);
});
test("actual units of a finished cycle come from the next cycle's start", () => {
  expect(historyRows(seedTwoCycles())[0]).toMatchObject({ actual: 540 });
});
```
- [ ] **Step 2:** Run `npx vitest run test/ui-history.test.ts`. Expected: FAIL.
- [ ] **Step 3:** Implement.
- [ ] **Step 4:** Run `npm test`.
- [ ] **Step 5:** Commit: `feat: history, backup, tariff facts`.

### Task 15: Ship

**Files:**
- Create: `README.md` (how to run, test, deploy; where to change rates)

- [ ] **Step 1:** `npm run typecheck && npm test && npm run build`. Expected: no errors; all tests PASS.
- [ ] **Step 2:** Lighthouse (Chrome DevTools, mobile) on `npm run preview`: PWA installable; accessibility ≥ 90. Fix what fails.
- [ ] **Step 3: Phone check** on a cheap Android in Chrome: install to home screen; airplane mode → app still opens with data; Malayalam renders; blink tap works one-handed; reminder link opens Google Calendar.
- [ ] **Step 4: Accuracy check** (spec goal ±15%): blink-measure 3 appliances against a plug-in watt meter or nameplate (iron/kettle/geyser); record the results in `README.md`.
- [ ] **Step 5 (owner):** Create a Cloudflare account → Pages → connect the repo or upload `dist/` → build command `npm run build`, output `dist`. Turn on Web Analytics for the site.
- [ ] **Step 6:** Commit: `docs: readme and launch checks`.

## Before public launch (owner, from spec §10)

- An electrician reviews `src/content/drains.ts`; set `reviewed: true` per card after review.
- A native Malayalam reader reviews `src/i18n/ml.ts` and the card texts.
- Photos of friends' meters: confirm the imp/kWh values and the cumulative kWh register on ToD meters.
- One real ToD bill and one bill with an unusual day count, to confirm §5.2's assumptions.
