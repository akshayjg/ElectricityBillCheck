# Expanding Electricity Detective beyond Kerala

_2026-12-11. A plan, not a commitment. Every state fact below comes from a quick web search, is **unverified**, and must be checked against the regulator's order before any rupee figure goes live._

## The short answer

- **Workable: yes, in stages.** All-at-once with exact rupee figures: no.
- **What already works in every state:** meter tracking in units, the forecast, the jump alert, blink tests and the hidden-drain checklist. None of them depend on a tariff. The app already has a units-only mode for this.
- **What doesn't scale for free:** rupee figures and "the line". India has about 70 electricity distributors and about 30 state regulators. Rates change most Aprils, orders are often scanned PDFs, and free-power schemes change with governments. A quick search for five states turned up **conflicting rules for four of them**. A wrong rupee figure is the one thing the app must never show, so each state's money side gets switched on only after it has been checked as carefully as Kerala's.

## Why other states are worth it

Several big states have a sharper "line" than Kerala, because their free-power schemes are reported to be all-or-nothing. Go one unit over and the whole bill becomes payable. That's exactly the moment this app warns about.

| State | Reported rule (unverified) | Line | Notes |
|---|---|---|---|
| Telangana | Gruha Jyothi: zero bill up to 200 units/month. Above that, the full tariff on every unit | 200/month | TGERC order confirms the 200 free units; the "full bill above 200" rule comes from news and explainers |
| Punjab | Free up to 300 units/month (600 per two months); above that, the full bill | 300/month or 600/2 months | Sources disagree on monthly vs two-monthly. SC/BC/BPL households may pay only the excess |
| Delhi | Free up to 200 units/month; 50% subsidy (capped at ₹800) for 201–400; none above 400 | 200 and 400 | Aadhaar and registration now required. One article contradicts the others |
| Karnataka | Gruha Jyothi: free up to the household's own average + 10% (or +10 units), max 200 | **different for every home** | Rules were revised; sources disagree on what happens above the limit |
| Tamil Nadu | 100 free units per two months for every home; slab rates above that | 500 per two months (reported slab change) | Two-month billing like Kerala; third-party slab rates all disagree |

Sources: [TGERC Gruha Jyothi order](https://tgerc.telangana.gov.in/file_upload/uploads/Tariff%20Orders/Current%20Year%20Orders/2024/Order%20regarding%20Gruha%20Jyothi%20Scheme.pdf) · [Telangana Today: full bill above 200](https://telanganatoday.com/gruha-jyothi-scheme-beneficiaries-to-pay-full-bill-if-usage-exceeds-200-units) · [Daily Pioneer: how Punjab's scheme works](https://dailypioneer.com/news/how-punjabs-300-unit-free-electricity-scheme-actually-works) · [Business Today: PSPCL notification](https://www.businesstoday.in/latest/economy/story/punjabs-pspcl-issues-notification-for-300-units-of-free-electricity-342512-2022-07-24) · [The Print: Delhi subsidy extended](https://theprint.in/india/delhi-cabinet-approves-extension-of-200-units-of-free-electricity-under-power-subsidy-scheme/1497696) · [India TV: Delhi Aadhaar rule](https://www.indiatvnews.com/delhi/delhi-govt-makes-aadhaar-mandatory-for-consumers-to-avail-benefits-of-power-subsidy-scheme-2026-10-13-1056848) · [The News Minute: Karnataka scheme](https://www.thenewsminute.com/article/explained-how-karnataka-free-electricity-scheme-will-work-178121) · [Star of Mysore: norms tightened](https://starofmysore.com/eligibility-norms-tightened-for-gruha-jyothi-scheme/amp) · [TNERC subsidy order 2025-26](https://tnerc.tn.gov.in/Orders/files/TO-Order%20No%20270320251635.pdf)

## The stages

### Stage A: every state, units only (small, do first)

- Replace "Another state" in setup with a list of all states and union territories. Every state except Kerala runs in units-only mode, with the line "rupee figures for your state are coming".
- Let people set their own line, e.g. "my free limit is 200 units a month" from their bill or scheme. The forecast and the daily budget then work for any state's free-power scheme in units, with no tariff data and no risk of a wrong rupee figure. **This is the most useful step for the least work.**
- Tips and checks that mention KSEB stay Kerala-only (already handled by `onlyBoard`).
- Effort: about a day. No new data to maintain.

### Stage B: one state at a time, rupees switched on

Each state goes live only when all of these are true:
1. The regulator's current tariff order is saved in `docs/source/<state>/`.
2. The calculator is tested against that order's own tables (like Kerala's ready reckoner) or, if there are none, against **at least 5 real bills** from that state.
3. The free-scheme rule (limit, all-or-nothing or excess-only, eligibility) is confirmed from the government order, not news.
4. The tariff has an end date. After it, figures show "provisional", and after 3 months with no update, the state falls back to units-only automatically.
5. Someone (you, or a helper from that state) has agreed to re-check it every April.

Suggested order (clearest rule and most value first; all still to be verified):
1. **Telangana:** one clear 200-unit cliff, monthly billing.
2. **Tamil Nadu:** two-month billing like Kerala, large population, 100 free units.
3. **Punjab:** big cliff; needs the monthly vs two-month question settled.
4. **Delhi:** two lines (200 and 400), with the subsidy capped in rupees.
5. **Karnataka:** each home's limit is different. The app asks for the limit printed on the bill rather than working it out.

Effort: my rough estimate is 1–2 days per state to build and test, plus finding real bills, plus a yearly check.

### Stage C: languages

Add Tamil, Telugu, Kannada, Punjabi and Hindi alongside the states that need them. The text system already falls back to English for any missing line, so a language can ship partly translated. Each needs a native reader before launch, the same as Malayalam.

## Changes the app needs (for Stage B)

- **Boards become data-driven:** each board gets its own tariff file, a scheme rule (`allOrNothing` / `excessOnly` / `cappedSubsidy` / `personalLimit`), billing period, and a "last checked" date shown on the bills page.
- **Setup asks one extra question where a scheme exists:** "Are you registered for <scheme>?" (and, for Karnataka, "your free limit from the bill").
- **"The line" comes from the board:** the free limit for scheme states, the slab cliff for Kerala-style tariffs.
- Tests per board, against official tables or real bills, same as Kerala.

## Risks

| Risk | What protects people |
|---|---|
| A scheme changes overnight (new government, new rules) | End date + automatic fall-back to units-only; "last checked" date visible |
| Eligibility rules (Aadhaar, registration, arrears, one connection) | Ask the user; never assume they qualify |
| Sources disagree | Only the regulator's or government's order counts; news is a lead, not a source |
| One person can't keep 30 states current | Stage A gives every state value with nothing to maintain; Stage B only where someone will keep it current |

## Decision for you

Start with **Stage A** (all states, units only, with a "set your own line" option)? It's small, safe, and makes the app useful across India straight away. Then pick the first Stage B state. My suggestion is Telangana.

## Status

**Stage A: done.** Every state and union territory is in setup. Each household can set its own monthly limit, and Telangana pre-fills 200 (Gruha Jyothi).

**Telangana (Stage B): built, switched off.**
- Calculator: `src/engine/tg.ts`, rates in `src/tariff/tg-lt1.ts`. Both are taken from the TGERC retail supply tariff order FY 2025-26 (§4.2.3–4.2.4 and the customer-charge table) and the TGERC Gruha Jyothi order of 16.03.2024. Copies are in `docs/source/telangana/`.
- Confirmed from the orders:
  - The month's units decide the category: up to 100, 101–200, above 200. Slabs are telescopic within each category, so the whole bill jumps at 101 and at 201.
  - The fixed charge is ₹10/kW (₹50/kW above 800 units). There is a customer charge by slab.
  - Gruha Jyothi gives a zero bill when the month's use is ≤ 200 units, for households with a white ration card linked to Aadhaar. At 201 units the whole bill is payable (about ₹1,138 at 1 kW).
- Still to confirm on real bills before switching it on (`live: true` in `src/boards.ts`):
  1. Whether a part kW counts as a whole kW for the fixed charge.
  2. The electricity duty rate (Telangana Electricity Duty Act; not in the order, so not included yet).
  3. How fuel surcharge (FSA) appears on the bill.
  4. ~~The FY 2026-27 order~~: read. Domestic rates are unchanged, valid 01.04.2026–31.03.2027 (`docs/source/telangana/TGERC-RST-order-FY2026-27.pdf`), so current figures are no longer provisional.
- **Needed from you:** photos of 5 recent Telangana bills, ideally including one around 100 units, one just over 200, and one with Gruha Jyothi.

## Status update (12 Dec 2026): every state and UT has a tariff file

- **One engine for every state:** `src/engine/generic.ts`, driven by data files in `src/tariff/states/<CODE>.ts`. It reproduces Kerala's 1,050-row ready reckoner and Telangana's calculator exactly.
- **35 tariff files from official regulator orders** (all states and UTs except Kerala, which keeps its own tested calculator). Each file has hand-worked tests citing the order, a `sources` list (official URLs; PDF text extracts in `docs/source/<CODE>/`), and a `gaps` list of what the order didn't settle (usually electricity duty and fuel surcharge).
- **Live:** Kerala only. Every other state runs **units-only** until real bills confirm its figures. `VERIFIED_STATES` in `src/tariff/states/index.ts` lists the states that are switched on; see `docs/verifying-a-state.md`. Open the app with `?preview` to see unverified figures for checking.
- **Free-power schemes modelled** (official sources): Telangana Gruha Jyothi (200), Punjab (300/month), Bihar (125), Delhi (free to 200, up to ₹800 off to 400), Karnataka Gruha Jyothi (each household's own allowance). Jharkhand's 200 units, Andhra Pradesh SC/ST and Chhattisgarh remain unconfirmed (gaps).
- **Fixed (12 Dec 2026):** quarterly bills (West Bengal), energy rates and fixed charges by load band (Punjab, Haryana Categories I–III), per-kW minimum charge (Nagaland).
- **Still not modelled:** rebates (prompt payment, prepaid, digital), time-of-day pricing for large homes, kVAh billing above 20 kW, BPL/lifeline categories. Delhi's last tariff order is 2021 (still in force). Nagaland and West Bengal have no 2026-27 order found, so their figures show as provisional.
