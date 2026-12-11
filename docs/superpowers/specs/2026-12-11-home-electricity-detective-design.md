# Home Electricity Detective (Kerala): design

_2026-12-11. Replaces the "bill check" idea in `docs/PLAN.md`; that file's §2 (tariff facts) is still the source for rates._

## 1. Intent

Kerala households on KSEB domestic supply (LT-1) get a bill every two months. They only learn what they used **after** it's spent. The tariff has a cliff: past 250 units/month (500 units on a two-month bill), every unit moves to a higher flat rate, so going from 500 to 501 units adds about ₹690. Homes also leak units through things nobody suspects: an old inverter and battery, a pump with a leaking foot valve, a fridge with a worn seal, earth leakage in old wiring.

The app is a **free detective on the phone, in English with a Malayalam option,** that:
1. warns **before** the bill that you're heading over the line, and says how to stay under it in practical terms (hours of AC, pump, geyser);
2. finds hidden waste with simple, safe tests anyone can do;
3. turns every finding into rupees, slab jump included.

**Why the owner wants it:** a genuinely useful tool for ordinary Kerala homes, built and run at ₹0. Calculators and bill checkers already exist and nobody needs them; early warning and hidden-drain detection don't exist.

## 2. Goals, non-goals, anti-goals

**Goals**
- A household can set up in under 2 minutes using only their last bill and their meter.
- After 2+ readings it shows a projected bill and a "stay under 500" daily budget.
- The blink test measures an appliance's watts to within ±15% for loads ≥50 W.
- A checklist of hidden drains, each with a safe test, a typical waste range, and the fix.
- ₹0 running cost; works offline after the first visit; shareable as a link.

**Non-goals (v1)**
- Bill photo reading / AI of any kind (possible later; see §9).
- Accounts, sync between phones, server-side storage.
- Push notifications from a server.
- Non-domestic tariffs, solar prosumers.
- Play Store app (the installable website can be wrapped later).

**Anti-goals (failure even if it "works")**
- **Unsafe advice.** The app must never tell anyone to open the distribution board, touch wiring, or work on the meter. The only actions it asks for are switching appliances, plugs, and the main switch on and off. Anything else says "call a licensed electrician".
- **Invented or overconfident advice.** Tips are a fixed, reviewed list, never generated text. Every waste figure is shown as a range and labelled "typical".
- **Tracking people.** No personal data leaves the phone. Analytics, if any, count visits only (Cloudflare Web Analytics: no cookies, no personal data).
- **Nagging or scaring.** Wording stays calm and practical: "worth checking", not "danger".

## 3. Constraints

- **Delivery:** installable website (PWA), chosen by the owner over a Play Store app and a WhatsApp bot (§4).
- **Cost:** ₹0. Static hosting on Cloudflare Pages free tier; no server code in v1.
- **Data:** all on the phone (`localStorage`), with export/import of a backup file because clearing browser data wipes it.
- **Language:** English by default, with Malayalam available from a toggle on every screen (chosen by the owner); every string in one file per language. A native reader reviews the Malayalam before launch.
- **Devices:** cheap Android phones, Chrome; slow networks. Small bundle, no heavy UI framework.
- **Ready for other states later:** everything Kerala-specific (tariff, the "line", bill wording, tips that mention KSEB) sits behind one "board" setting, so other boards can be added without rework. With no tariff for a board, the app runs in **units-only mode**: tracker, jump alert, blink tests and drain checklist all work; rupee figures and "the line" are hidden.
- **Tariff:** the calculator already built (`src/engine/compute.ts`, `src/tariff/lt1-domestic.ts`) is reused unchanged; it's tested against all 1,050 rows of KSEB's ready reckoner. Current rates run to 31.03.2027; a new order is expected after that.

## 4. Approaches considered

**What to build** (decided in conversation):
| Option | Verdict |
|---|---|
| Bill checker (photo of bill → is it correct?) | Dropped: tells people what they already paid; few need it |
| **Meter tracker + hidden-drain detective** | **Chosen**: acts before the bill, finds real waste |
| Appliance guesser (list appliances → estimated bill) | Later, as a "what if I buy an AC?" screen; relies on guesses |

**How to deliver** (owner picked option 1):
| Option | Trade-off |
|---|---|
| **1. Installable website (PWA)** | ₹0, share by link, offline. Reminders only via a calendar event (no server push) |
| 2. Play Store Android app | reliable reminders; ~₹2,000 fee, review, install hurdle |
| 3. WhatsApp bot | familiar; Meta per-conversation fees + server + database = monthly cost; blink test clumsy in chat |

## 5. What it does

### 5.1 Setup (first visit, one screen)
Asked once, all editable later. Every field says where to find it ("on your last bill: …"):
- **Last meter reading on your bill** and **its date**: the start of the current cycle.
- **Billing**: every 2 months (default) or monthly.
- **Phase**: single (default) / three.
- **Connected load** in watts (on the bill; default 3,000 if unknown).
- **BPL card?** (default no).
- **Meter blink constant** ("imp/kWh", printed on the meter face, commonly 3200 or 1600). Optional; asked only when the blink test is first used.

### 5.2 Readings and early warning (home screen)
The user types the meter's kWh reading (digits only) whenever they like; every 3–4 days is suggested.
```
┌───────────────────────────────┐
│ 372 units · day 41 of 60      │
│ Heading for ≈ 545 units  ⚠️    │
│ Bill ≈ ₹4,700  (under 500: ≈₹3,500) │
│ Stay under: 6.4 units/day     │
│ ≈ 1½ hours less AC a day      │
│ [ + Add reading ]             │
├───────────────────────────────┤
│ Use per day ▁▂▂▃▂▅▇  (jump!)  │
└───────────────────────────────┘
```
- **Units so far** = latest reading − cycle-start reading.
- **Cycle end = the expected next meter-reading date**: default start + 60 days (2-month) or + 30 (monthly), editable, because the reader may come on day 55 or 66. Show it on the home screen ("Reader expected ~12 Feb"). Slab limits stay fixed at 250 × months whatever the day count, which matches the ready reckoner (it depends on units only). **To verify** on a real bill with an odd day count; if KSEB scales the limits by days, add a wrapper around `computeBill`, without changing the calculator.
- When the user enters a new bill, they start a new cycle; past cycles stay in history.
- **Projection**: units so far ÷ days elapsed × cycle length. Once there are 3+ readings, weight the last 7 days more, so recent changes show quickly. Exact weighting is left to the builder; it must stay explainable in one sentence.
- **Bill estimate**: `computeBill` with the projected units, setup's phase/load/BPL, the expected reading date. Shown as "≈ ₹X (energy + fixed + duty; meter rent and fuel surcharge extra)".
- **Time-of-day (ToD) homes**: the circular puts domestic use above 250 units/month on ToD pricing (day 6 AM–6 PM −10%, evening 6–10 PM +25%). v1 takes **one** cumulative kWh reading and estimates without the ToD split. When the projection is over the line, add one line: "If your bill shows day/peak/night units, evening use costs 25% more and daytime use 10% less; moving the pump, washing and ironing to daytime lowers it." Also add a "shift to daytime" checklist card. Zone readings and possible monthly billing for ToD homes are **to verify** on a real ToD bill and meter, then a v1.1 item.
- **After 31.03.2027** (no known tariff): estimate with the latest known rates and label the figure "provisional: new KSEB rates expected from April 2027". This needs one small calculator change: `tariffFor` gets a fallback that returns the latest tariff marked provisional, with a test. Bills that span the change aren't day-split in v1; the provisional label covers them.
- **The line**: if the projection is above `250 × months`, show the saving from staying under it and the daily budget = (limit − units so far) ÷ days left. If already over, say so plainly and show the next cut-off that still matters (the non-telescopic slabs 300/350/400/500 × months, which also step up).
- **Practical translation**: express units/day to save as hours of the household's biggest measured appliance (from blink tests), else a default (1.5-ton AC ≈ 1.3 kW). Defaults live in the tips data file (§6).
- **Validation**: a reading lower than the previous one is rejected with "check the number" (meter replacement → "start a new cycle" link). Implausible jumps (>50 units/day) ask for confirmation.

### 5.3 Jump alert
After each reading, compare the daily rate since the previous reading with the average of earlier intervals in this cycle. If it's ≥1.5× **and** at least 2 units/day higher, show:
> Your daily use went from 6 to 11 units since Tuesday. If nothing changed at home (guests, heat, a new appliance), something may be running that shouldn't. **Check these first:** pump · inverter · fridge · [Run always-on test]

### 5.4 Blink test: measure anything with the meter light
The meter's LED flashes once per 1/imp kWh. One method for every load: **time a number of flashes**. The user taps on a flash to start, then taps on every flash after it. Watts = 3,600,000 × intervals ÷ (imp × seconds from first tap to last). The app keeps asking for more taps until **at least 4 intervals and at least 30 s** have passed, so one mistimed tap is a small error. Very small loads (a flash less than once a minute) show "under ~20 W": good enough to rule something out. No fixed 60-second timer.

To keep the fridge compressor from switching on or off mid-test and skewing it, the instructions ask the user to **switch the fridge off at the plug for the 2–3 minutes of the test** (harmless) unless the fridge itself is being measured.

**How the ±15% goal is checked:** on at least 3 appliances, compare the blink result with a plug-in watt meter or a fixed-element nameplate (iron, kettle, geyser).

Uses:
- **Measure one appliance:** measure with the appliance off, then on; the difference is the appliance. Save it as a named appliance with watts → used for translations, and "costs ₹X per month at your hours".
- **Always-on test:** switch off everything you'd normally turn off; leave the inverter as usual and the fridge off for the test → the watts left = the always-on load, plus the fridge's typical 30–80 W average added back. Above ~150 W → open the hidden-drain checklist in likely order.
- **Everything-off test (house wiring), main switch ON:** unplug or switch off every appliance, the inverter and the fridge; watch the LED for **5 minutes** (catches anything above ~4 W on a 3200 meter). Still flashing → "something is still on, or current is leaking in the wiring: call a licensed electrician."
- **Main-switch test (meter side), main switch OFF:** switch off only the main switch (a normal household action). Still flashing → "the problem is before your main switch: contact your KSEB section office." The inverter powering the house during this test doesn't affect the meter; say so.
- The app never asks the user to open the board, touch wiring, or switch anything other than appliances, plugs and the main switch.

### 5.5 Hidden-drain checklist
A list of cards, each: name, why it wastes, a **safe** check (switching only), typical waste range in units/day, rupee impact for this household (via `computeBill`, including whether it alone pushes them over the line), the fix, and whether it needs an electrician. The user marks each card "checked: fine / found a problem / skip". Ordering: always-on causes first if the always-on test was high, otherwise by typical waste.

Starting list (content to be written with an electrician; ranges below are placeholders the builder must not present as fact until reviewed):
| Card | Check | Fix |
|---|---|---|
| Old inverter / weak battery | blink test with inverter input on vs off | battery replacement; service; switch off when power is stable |
| Water pump running long | time a tank fill; listen for restarts; blink test | foot valve, float switch, tank leak: plumber/electrician |
| Fridge | door-seal paper test; frost; age >10 yrs; gap from wall | seal; defrost; placement; replace when it dies |
| Geyser | left on; thermostat; blink test after the water is hot | timer habit; thermostat: electrician |
| Earth leakage | main-switch test | electrician; RCCB |
| Standby (set-top box, TV, PC, chargers) | always-on test before/after unplugging | switch off at the plug |
| Old fans and regulators | blink test; resistor-type regulator | electronic regulator; BLDC fan |
| Old lights | count non-LED bulbs/tubes | LED |
| AC | temperature setting; old non-inverter; filter | 24–26 °C; clean filter; service |
| Outdoor/always-on lights, aquarium, motor left on | walk-round | timers, habits |

### 5.6 Reminders
A **"Remind me"** button adds a calendar event that repeats every 3 days ("Check your meter reading", with a link to the app). On Android it opens a Google Calendar "add event" link, because `.ics` downloads often don't open a calendar there; elsewhere it falls back to a `.ics` file. No server needed.

### 5.7 History and backup
- Past cycles: units, projected vs actual (once the next bill's reading is entered), appliance measurements, checklist state.
- **Export** to a JSON file / **Import** from it. A nudge to export once a cycle.

### 5.8 Tariff facts screen
A short, static "how your bill is calculated" page (Malayalam/English) with the 500-unit cliff illustrated; content from `docs/PLAN.md` §2.

## 6. Data

```ts
type Store = {
  version: 1;
  setup: { months: 1 | 2; phase: "1" | "3"; connectedLoadW: number; bpl: boolean; impPerKwh?: number; lang: "ml" | "en" };
  cycles: { startDate: string; startReading: number; readings: { date: string; kwh: number }[] }[]; // last = current
  appliances: { name: string; watts: number; hoursPerDay?: number; measuredAt: string }[];
  tests: { kind: "alwaysOn" | "mainSwitch"; date: string; watts?: number; leaked?: boolean }[];
  checklist: Record<string /* card id */, "fine" | "problem" | "skip">;
};
```
Tips are a static data file (`src/content/drains.ts`): id, ml/en text fields, `unitsPerDay: [min, max]`, `needsElectrician`, `alwaysOn: boolean`, plus a defaults table of common appliance wattages.

## 7. Decided technical choices

- Vite + TypeScript, no UI framework (screens are simple forms and cards); Vitest for tests.
- PWA via `vite-plugin-pwa` (manifest + offline cache); installable from Chrome.
- Hosting: Cloudflare Pages, free; Cloudflare Web Analytics for visit counts only.
- Font: Noto Sans Malayalam (self-hosted subset).
- Calculator: existing `src/engine/compute.ts`, unchanged except the provisional-tariff fallback in §5.2.

## 8. Left to the builder

Component and file structure, styling and visual design (within: large text, high contrast, thumb-reachable buttons), the exact projection weighting (explainable in one sentence), chart rendering (inline SVG is enough), copywriting drafts for review, test structure beyond the rule that the projection, budget, blink and jump logic are unit-tested.

## 9. Later (not v1)

- Bill photo reading (Haiku 5.5, 3 free reads/day, spend cap): auto-fill setup and the cycle-start reading.
- "What if I buy an AC / geyser?" screen.
- Reading the meter display from a photo.
- Play Store wrapper (TWA) if people want reliable reminders.
- New tariff from April 2027 (add to `lt1-domestic.ts`; period split per `docs/PLAN.md` §2.6).

## 10. Open items (owner)

- An electrician to review the drain list, waste ranges and test wording.
- A native Malayalam reader for all text.
- Real KSEB meters: confirm the imp/kWh values in use, and which display register is the cumulative kWh on ToD meters (photos from friends' meters).
- One real ToD bill (is it monthly? how are zones printed?) and one bill with an unusual day count (are the slab limits still 250 × months?).

## 11. Calls made by Claude (check while reading)

1. Slab limits fixed per bill regardless of day count; the expected reading date is editable (§5.2).
2. ToD homes: single reading, estimate without the ToD split plus a one-line note and a "shift to daytime" card; zone readings in v1.1 (§5.2).
3. After March 2027: provisional estimate on the latest rates (§5.2).
4. Blink test: time several flashes (≥4 intervals, ≥30 s), fridge off during tests, accuracy checked against a watt meter (§5.4).
5. Leakage split into two tests: everything off with the main switch on (house wiring → electrician), and main switch off (meter side → KSEB) (§5.4).
6. Reminders via a Google Calendar link on Android, `.ics` elsewhere (§5.6).
7. Kerala-specific parts behind a "board" setting, plus a units-only mode, so other states can be added later (§3).
