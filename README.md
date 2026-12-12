# Electricity Detective

A free, offline web app for Kerala homes. It tracks your meter, warns before your KSEB bill crosses the 500-unit line, measures appliances with the meter's blinking light, and walks you through hidden-drain checks. English by default, with all 22 scheduled Indian languages in the language picker. All data stays on the phone.

Design: [docs/superpowers/specs/2026-12-11-home-electricity-detective-design.md](docs/superpowers/specs/2026-12-11-home-electricity-detective-design.md)

## Run

```bash
npm install
npm run dev        # http://localhost:5173
npm test           # all tests (the tariff is checked against KSEB's 1,050-row ready reckoner)
npm run build      # typecheck + production build in dist/
npm run preview    # serve dist/ locally
```

## Where things live

| What | File |
|---|---|
| KSEB rates (add the April 2027 order here) | `src/tariff/lt1-domestic.ts` |
| Bill calculator | `src/engine/compute.ts` |
| Forecast, the line, jump alert | `src/engine/projection.ts` |
| Blink-test maths | `src/engine/blink.ts` |
| Hidden-drain cards and appliance wattages | `src/content/drains.ts` |
| Interface text, one file per language (`en.ts` is the source; tests check every key, placeholder and step) | `src/i18n/<code>.ts` |
| Drain-card and appliance text in other languages | `src/content/i18n/<code>.ts` |
| Screens | `src/ui/*.ts` |

Adding another state: add a board in `src/boards.ts` with its own `estimate` and `lines`. Without them the app runs in units-only mode.

## Languages

English plus the 22 languages of the Eighth Schedule (`src/i18n/languages.ts`). Urdu, Kashmiri and Sindhi lay out right-to-left. Any line missing from a language falls back to English. Every translation except English is a **draft machine translation**: a native reader should review each file (start with the safety lines in the drain cards) and remove the DRAFT note at its top.

## Deploy (Cloudflare Pages, free)

1. Push this repo to GitHub (or use "Upload assets" with the `dist/` folder).
2. Cloudflare dashboard → Workers & Pages → Create → Pages → connect the repo.
3. Build command `npm run build`, output directory `dist`.
4. Site → Metrics → turn on Web Analytics (counts visits only; no cookies).

## Before public launch

- [ ] An electrician reviews `src/content/drains.ts`; set `reviewed: true` on each card after review.
- [ ] Native readers review each language file in `src/i18n/` and `src/content/i18n/` (Malayalam first for Kerala).
- [ ] Photos of friends' meters: confirm the imp/kWh values, and which display shows cumulative kWh on time-of-day meters.
- [ ] One real time-of-day bill and one bill with an unusual day count, to confirm the forecast assumptions.
- [ ] Phone check on a cheap Android: install to home screen; airplane mode still opens with data; the blink tap works one-handed; the reminder opens Google Calendar.
- [ ] Blink accuracy (goal ±15%): measure 3 appliances (iron, kettle, geyser) against their nameplate or a plug-in watt meter and note the results here.

| Appliance | Nameplate / watt meter | Blink test | Error |
|---|---|---|---|
| | | | |
