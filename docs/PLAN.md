# KSEB Bill Check — build plan

> **Replaced (2026-12-11)** by `docs/superpowers/specs/2026-12-11-home-electricity-detective-design.md`.
> §2 (the tariff rules) is still correct and is the source the new design uses. The rest describes the dropped bill-check idea.

_Written 2026-12-11. Source for every tariff figure: `docs/source/KSEB-tariff-circular-2025-2027.pdf`
(KSEB circular on the KSERC order; the page numbers below are the circular's own)._

## 1. What it is

A free, Malayalam-first web page. Someone in Kerala photographs their KSEB domestic bill. The page:

1. reads the bill (units, dates, phase, every charge line),
2. lets them fix anything it misread,
3. re-computes the bill from the official tariff, line by line,
4. says in plain Malayalam whether the bill is right, and if the amount jumped, **why**: usually because consumption crossed the 250 units/month (500 units for a two-month bill) line, where every unit moves to a higher rate.

**Why it should exist:** online calculators disagree (₹3.25–9.40/unit) and get the two-month rule wrong. None of them reads the actual bill.

**v1 is done when:**
- the calculator matches all 1,050 rows of KSEB's own ready-reckoner tables (Annexure-F) exactly;
- 15 or more real bills re-compute to within ₹1 per line, or every gap has a known reason;
- on those same bills, the photo reader gets the key fields right at least 9 times in 10, and the confirm screen catches the rest;
- a native Malayalam reader signs off on the explanation text.

## 2. The rules (confirmed from the circular)

### 2.1 Which rates apply when

| Period | Rates |
|---|---|
| 05.12.2024 – 31.03.2025 | "pre-revised" column below |
| 01.04.2025 – 31.03.2027 | "revised" column. **The same rates cover FY 2025-26 and FY 2026-27.** |
| from 01.04.2027 | **A new KSERC order is expected** (the 2027–32 rules are already final). Add a new table when it is published. |

### 2.2 Energy charge, LT-1 domestic (₹/unit, monthly slabs), p.7 Table-2

| Monthly units | 05.12.2024 | 01.04.2025 |
|---|---|---|
| 0–40 (BPL only, load ≤1000 W) | 1.50 | 1.50 |
| **Telescopic (total ≤250):** each slab charged at its own rate | | |
| 0–50 | 3.30 | 3.35 |
| 51–100 | 4.15 | 4.25 |
| 101–150 | 5.25 | 5.35 |
| 151–200 | 7.10 | 7.20 |
| 201–250 | 8.35 | 8.50 |
| **Non-telescopic (total >250):** ONE rate on ALL units | | |
| 0–300 | 6.55 | 6.75 |
| 0–350 | 7.40 | 7.60 |
| 0–400 | 7.75 | 7.95 |
| 0–500 | 8.05 | 8.25 |
| above 500 | 9.00 | 9.20 |

### 2.3 Fixed charge (₹/consumer/month), p.6 Table-1

| Monthly units | 1-ph (2024) | 3-ph (2024) | **1-ph (2025)** | **3-ph (2025)** |
|---|---|---|---|---|
| 0–40 BPL ≤1000 W | nil | nil | nil | nil |
| 0–50 | 45 | 120 | 50 | 130 |
| 51–100 | 75 | 160 | 85 | 175 |
| 101–150 | 95 | 190 | 105 | 205 |
| 151–200 | 130 | 200 | 140 | 215 |
| 201–250 | 145 | 220 | 160 | 235 |
| 0–300 | 190 | 225 | 220 | 240 |
| 0–350 | 215 | 235 | 240 | 250 |
| 0–400 | 235 | 240 | 260 | 260 |
| 0–500 | 265 | 265 | 285 | 285 |
| above 500 | 290 | 290 | 310 | 310 |

### 2.4 Two-month bills: **double the slab limits and the fixed charge** (settled)

This is the point where the online calculators go wrong. The circular's ready reckoner (Annexure-F, pp.48–58) and its two-month fixed-charge table (p.8 Table-3) both show it:
- slab limits doubled: 0–100, 101–200, … 401–500 telescopic; then 0–600, 0–700, 0–800, 0–1000, above 1000 non-telescopic;
- fixed charge = 2 × the monthly figure for the doubled slab (e.g. 401–500 units → ₹320, 0–600 → ₹440, single phase).

Spot checks from Annexure-F (revised rate): 100 units → ₹335.00; 101 → ₹339.25; 500 → ₹2,865.00; **501 → ₹3,381.75** (= 501 × 6.75); 1000 → ₹8,250.00.

**The slab jump in numbers** (single phase, two-month bill, before meter rent and fuel surcharge):

| | 500 units | 501 units |
|---|---|---|
| Energy | 2,865.00 | 3,381.75 |
| Fixed | 320.00 | 440.00 |
| Duty 10% | 286.50 | 338.18 |
| **Total** | **3,471.50** | **4,159.93** |

One more unit costs **₹688.43**. This is the result the app exists to explain.

### 2.5 Other lines on the bill

| Line | Rule | Source | v1 handling |
|---|---|---|---|
| Electricity duty | 10% of the **total** energy charge, worked out before any subsidy | p.9 Step-8, Table-4 | compute |
| Govt subsidy, energy part ("C") | applies only to two-month use ≤240 units; **the amount isn't in this circular** | p.9 Step-7 | **read from the bill**; encode once real bills show the pattern |
| Govt subsidy, fixed part | ₹40 per two months for single phase, ₹0 for three phase (two-month use ≤240) | p.9 | compute |
| Meter rent | "as ordered by KSERC"; **rate not in this circular** | p.9 Step-6 | read from bill; check later |
| Fuel surcharge | set month by month; not in this circular | p.9 Table-4 | read from bill; check that rate × units = amount |
| BPL ≤1000 W, ≤40 units/month (≤80 two-month) | ₹1.50/unit, no fixed charge | p.3, p.7, Annexure-D | compute (BPL status is asked, not guessed) |
| BPL ≤1000 W, 41–50/month (81–100 two-month) | ₹1.50/unit with govt subsidy, no fixed charge | p.3, p.7, Annexure-E | compute |
| BPL with a cancer patient or ≥40% disability, load ≤2000 W | ₹1.50/unit up to 100 units/month, normal tariff above | p.3 | compute (asked) |
| Load ≤500 W and ≤30 units/month | free (NPG) | p.3 | compute |
| ToD (time-of-day) | applies to domestic use >250 units/month: day 6 AM–6 PM at 90%, peak 6–10 PM at 125%, off-peak 10 PM–6 AM at 100% of the slab rate | pp.4–5, p.10 Table-5 | compute from the zone readings on the bill (**check against a real ToD bill**) |
| Solar prosumers | net billing + ToD | p.11 | **out of v1**: show "not supported yet" |

> The circular's Table-5 prints off-peak as "6PM to 10 PM". That is a typo; item 25 and normal practice give 10 PM–6 AM. Confirm it on a ToD bill.

### 2.6 Billing periods that cross a rate change

For the April 2025 change, KSEB charged a share of the bill at old rates and a share at new rates, weighting each by days on a 60-day basis (Annexure-C: on 01-05-25 the new-rate share is 0.5167 = 31/60). Expect the same method in April 2027. The calculator should do this split for any bill whose period crosses an effective date.

## 3. How it's built

```
 Phone browser (static page, Malayalam/English)
   ├─ take photo / pick screenshot
   ├─ POST image ───────────────►  one serverless function
   │                                 └─ Claude vision → bill fields (strict JSON)
   │◄───────────── fields ─────────┘   (image not stored, not logged)
   ├─ confirm screen: user checks/edits the fields
   ├─ calculator (runs in the browser, pure TypeScript)
   │     tariff tables (JSON, by effective date)
   ├─ compare line by line → verdict
   └─ Malayalam explanation built from templates and the calculator's numbers
```

| Choice | Pick | Why |
|---|---|---|
| Language | TypeScript throughout | one calculator shared by the page, the tests and the function |
| Page | Vite + plain TS (add a small UI library only if the screens need it) | 3 screens; a framework would be extra weight on cheap phones |
| Hosting | Cloudflare Pages + one Worker (Vercel works the same way) | free tier, and the API key stays on the server |
| Tests | Vitest | runs the Annexure-F tables directly |
| Photo reading | Claude API, `claude-haiku-5-5`, structured outputs (`output_config.format`) | cheapest option, about ₹0.10 per read. Try `claude-opus-5-5` only if Haiku can't read real bills well enough. |
| Cost control | **Typing the numbers in is unlimited and free. Photo reading: 3 free reads per phone per day**, plus a monthly spend limit set in the Anthropic Console (suggested ₹400). When the limit is hit, the page falls back to typing. | worst case is the limit you set; if nobody uses it, the cost is ₹0 |
| Abuse control | Cloudflare Turnstile + the per-IP daily count in the Worker | every read costs money |
| Explanation | fixed Malayalam templates filled with the calculator's numbers, no AI | no invented rupee amounts; free; reviewable |
| Database | none | nothing needs storing |
| Font | Noto Sans Malayalam | renders well on low-end Android |

This is a personal project, so the Christ ERP gateway/Vault setup doesn't apply. The only secret is the Claude API key, stored as a Worker secret.

## 4. Data shapes

### 4.1 Tariff file: `src/tariff/lt1-domestic.ts` (shape shown as JSON)

```jsonc
[
  {
    "effectiveFrom": "2025-04-01", "effectiveTo": "2027-03-31",
    "source": "KSEB circular 2025-27, Table-1/2 (pp.6-7)",
    "telescopicLimit": 250,                 // monthly
    "telescopic": [[50,3.35],[100,4.25],[150,5.35],[200,7.20],[250,8.50]],   // [upTo, rate]
    "nonTelescopic": [[300,6.75],[350,7.60],[400,7.95],[500,8.25],[null,9.20]],
    "fixed": {                              // [upTo, 1-ph, 3-ph], monthly
      "slabs": [[50,50,130],[100,85,175],[150,105,205],[200,140,215],[250,160,235],
                [300,220,240],[350,240,250],[400,260,260],[500,285,285],[null,310,310]]
    },
    "bpl": { "maxLoadW": 1000, "rate": 1.50, "freeFixedUpTo": 50 },
    "dutyPct": 10,
    "fixedSubsidyBimonthly": { "1ph": 40, "3ph": 0, "maxBimonthlyUnits": 240 },
    "tod": { "day": 0.90, "peak": 1.25, "offPeak": 1.00 }
  },
  { "effectiveFrom": "2024-12-05", "effectiveTo": "2025-03-31", "...": "pre-revised column" }
]
```

### 4.2 What the photo reader returns (strict schema; every field may be `null`)

```ts
type BillFields = {
  billDate: string; periodFrom: string; periodTo: string;   // ISO dates
  billingCycle: "monthly" | "bimonthly";
  tariff: string;            // expect "LT-1A" / "LT IA"; anything else → unsupported
  phase: "1" | "3";
  connectedLoadW: number;
  prevReading: number; currReading: number; units: number;
  tod: { day: number; peak: number; offPeak: number } | null;
  lines: {                    // as printed, in ₹
    energy: number; fixed: number; duty: number; meterRent: number;
    fuelSurcharge: number; subsidy: number; other: number; total: number;
  };
  readConfidence: "clear" | "partly_unclear" | "unreadable";
};
```
**Never read or keep:** name, address, consumer number, bill number. Leave them out of the schema so the model never returns them.

## 5. The calculator (core logic)

```
compute(bill, profile{bpl, cancerOrDisability}) →
  months   = bimonthly ? 2 : 1
  periods  = split bill.periodFrom..periodTo at tariff effective dates  → [(tariff, share)]
  for each (T, share):
     E, F    = energyAndFixed(T, units, months, phase, tod, profile)
  energy   = Σ E × share ;  fixed = Σ F × share
  duty     = round2(energy × dutyPct/100)          // before subsidy
  subsidy  = fixedSubsidy (+ energy subsidy as read from the bill, flagged "taken from bill")
  meterRent, fuelSurcharge = as read (flagged "not checked")
  total    = energy + fixed + duty + meterRent + fuelSurcharge + other − subsidy

energyAndFixed(T, units, months, phase, tod, profile):
  limit(x) = x × months                       // the two-month rule
  if NPG / BPL / cancer-disability case applies → concessional path
  if units ≤ limit(250):                       // telescopic
       E = Σ over slabs of min(remaining, limit(slabWidth)) × rate
  else:                                        // non-telescopic
       R = rate of first slab with units ≤ limit(upTo)
       E = tod ? R × (0.9·day + 1.25·peak + 1.0·offPeak) : R × units
  F = fixed slab chosen with the same doubled limits, × months
```
Also return the **explanation facts**: the slab used, telescopic or not, how far the units are from the next boundary, and what the bill would be at 250×months units.

**Tests (written first):**
- the tests read Annexure-F (pp.48–58, both columns, 1–1,050 units) straight from `docs/source/*.txt` (`test/annexure.ts`); every row must match to the paisa;
- Annexure-D/E (BPL tables);
- the Table-3 two-month fixed charges;
- the 500 → 501 jump example from §2.4;
- a bill whose period crosses 01.04.2025, checked against the Annexure-C factors;
- each real bill collected in Phase 0 becomes a fixture (with personal details removed).

## 6. Reading the photo

- **Input:** `<input type="file" accept="image/*" capture="environment">`. Shrink the image in the browser to about 1600 px on the long edge as a JPEG before upload (faster on mobile data, fewer tokens).
- **Bill kinds to support:** (a) the thermal spot-bill printout from the meter reader, often faded or curled; (b) a screenshot or PDF of the KSEB e-bill or app; (c) the SMS bill as a screenshot. It usually has units and total but no breakdown, so the app does a "units + total only" check.
- **Prompt:** say what a KSEB bill looks like and the Malayalam labels for each line. Ask for `null` rather than a guess, and to set `readConfidence` honestly. Never put the user's text in the prompt (there is none).
- **Checks before the confirm screen:** `currReading − prevReading == units` (allow meter-change cases); the lines add up to the total within ₹1; period length is 28–33 days for monthly or 56–65 for two-month bills. Highlight any field that fails a check.
- **Confirm screen** (the trust boundary): every field editable, failed fields highlighted, two questions the bill can't answer: "BPL card?" and "Family member with cancer or ≥40% disability?". Manual entry without a photo uses the same screen.

## 7. Verdict and explanation

Compare each line: |computed − printed| ≤ ₹1 counts as a match.

| Verdict | When |
|---|---|
| ✅ ബിൽ ശരിയാണ് (bill is correct) | all checked lines match |
| ⚠️ വ്യത്യാസം (difference) | a line differs: name the line, both amounts, and the likely reason (wrong slab, wrong phase, period split, a rate the app doesn't know) |
| ❓ പരിശോധിക്കാനായില്ല (couldn't check) | unsupported tariff, prosumer, or a key field missing |

Always also show: "subsidy, meter rent and fuel surcharge are taken from your bill, not checked" (until §2.5 is filled in).

**Template examples (to be reviewed by a native reader):**

- Slab jump:
  > ഈ ബില്ലിലെ രണ്ടുമാസത്തെ ഉപയോഗം **{units} യൂണിറ്റ്** ആണ്. 500 യൂണിറ്റ് കടന്നതോടെ സ്ലാബ് രീതി മാറി: എല്ലാ യൂണിറ്റിനും ഒരേ നിരക്കായ **₹{rate}** ബാധകമായി. 500 യൂണിറ്റിൽ നിന്നിരുന്നെങ്കിൽ ബിൽ ഏകദേശം **₹{saving}** കുറവായിരുന്നേനെ.
- Normal telescopic:
  > {units} യൂണിറ്റിന് ഓരോ സ്ലാബിനും അതിന്റെ നിരക്കിലാണ് കണക്കാക്കിയത്: {slabBreakdown}. ആകെ ഊർജ്ജ നിരക്ക് ₹{energy}.
- Close to the line:
  > അടുത്ത ബില്ലിൽ {gap} യൂണിറ്റ് കൂടി ഉപയോഗിച്ചാൽ 500 യൂണിറ്റ് പരിധി കടക്കും; അപ്പോൾ ബിൽ ഏകദേശം ₹{jump} കൂടും.

Each template has an English twin behind a language toggle.

## 8. Privacy, cost, abuse

- The image goes browser → Worker → Claude and nowhere else. No storage, no logs of the image or the fields. Say this on the page in one line.
- The schema never asks for name, address or consumer number.
- Turnstile on the upload, and 3 free photo reads per phone (IP) per day.
- Monthly spend limit in the Anthropic Console. When it's reached, the API refuses and the page switches to typing.
- Measure the real cost per read in Phase 2. Move to Opus only if Haiku's accuracy isn't good enough.
- Manual entry is always free and never calls the API.

## 9. Build phases

### Phase 0: ground truth (no code)
1. Collect 15–20 real bills from yourself, family and friends: spot-bill printouts, e-bill PDFs, SMS screenshots; single and three phase; at least one BPL, one ToD (>250/month), one above 500 two-month units, one with a subsidy line.
2. For each, write down the true field values by hand (`test/bills/NN.json`), with personal details removed.
3. Use them to fill in §2.5: the energy-subsidy amounts, meter rent by phase, fuel surcharge rates by month, and the ToD zone hours.
4. Check KSERC's site for any 2026-27 order that changed rates after this circular (none found so far).

**Done when** every open line in §2.5 is answered or marked "read from bill".

### Phase 1: calculator (no UI)
1. TypeScript + Vitest (Vite comes in with the page in Phase 3).
2. `test/annexure.ts`: the tests read Annexure-D/E/F straight from `docs/source/KSEB-tariff-circular-2025-2027.txt`, with no generated files.
3. `src/tariff/lt1-domestic.ts` (§4.1, as a typed TS constant instead of JSON).
4. `src/engine/compute.ts` (§5), written test-first.
5. Real-bill fixtures from Phase 0.

**Done when** all Annexure fixtures pass exactly and every real bill matches within ₹1, or each gap is explained.

### Phase 2: reading the photo
1. Worker `POST /api/read-bill`: check the Turnstile token, size cap (5 MB), image type; call Claude with the §4.2 schema; return fields or an error. Nothing is stored.
2. `scripts/eval-reader.ts`: run every Phase 0 photo through the reader and score each field against the hand-written values. Record accuracy and cost per read for Haiku (and Opus only if Haiku falls short).
3. Improve the prompt until the key fields (units, dates, phase, total, energy, fixed) score at least 90%.

**Done when** the eval report shows that score and a cost per scan you accept.

### Phase 3: the page
1. Screen 1: photo / manual entry (Malayalam first, toggle to English).
2. Screen 2: confirm fields (§6), with failed checks highlighted.
3. Screen 3: verdict, line-by-line table, explanation, "what if I use N fewer units" slider (free: it reuses the calculator).
4. Test on a cheap Android phone over 3G-level throttling.

**Done when** someone who has never seen it goes from photo to verdict without help.

### Phase 4: launch
1. A native Malayalam reader reviews every template.
2. Deploy, then share with the 15–20 people whose bills you used and ask for feedback.
3. Add an obvious "this looks wrong" link (a mailto with the computed vs printed numbers, no image).

### Phase 5: April 2027 tariff
When KSERC publishes the new order: add a new entry to the tariff file, add its ready-reckoner tables as fixtures, and the period split (§2.6) handles the change-over bills.

## 10. Risks and open questions

| Risk | Mitigation |
|---|---|
| The calculator is wrong and tells someone to dispute a correct bill | Annexure-F tests to the paisa; every verdict shows its working; wording says "check with your section office", never "KSEB overcharged you" |
| Faded thermal prints can't be read | confirm screen + manual entry; tips on retaking the photo |
| New tariff in April 2027 | rates stored by date; Phase 5 |
| ToD bill layout unknown | needs a real ToD bill in Phase 0; until then ToD bills get "couldn't check" |
| Subsidy / meter rent / fuel surcharge rules not in the circular | read from the bill and label them so; fill in from real bills |
| API cost if it gets popular | per-IP cap, Turnstile, Haiku option, manual path is free |

## 11. Not in v1

Non-domestic tariffs (LT-2 onward), solar prosumers, saving bill history, accounts, WhatsApp bot, push reminders, any KSEB portal scraping, PDF upload (a screenshot works).
