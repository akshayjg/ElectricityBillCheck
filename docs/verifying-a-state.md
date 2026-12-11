# Switching on a state's rupee figures

Every state's tariff file (`src/tariff/states/<CODE>.ts`) is built from that state regulator's official order. It stays **off** (the app shows units only for that state) until real bills confirm it. Each file lists in `gaps` what the order didn't settle: often electricity duty, fuel surcharge, and how part-kW loads are charged.

## 1. Collect bills

At least **5 recent domestic bills** from that state, from the main state discom named in the file's `discom` field. Try to include:
- one just below and one just above each jump point (the file's group limits, e.g. 100 and 101 units);
- one from a household on the state's free-power scheme, if the file has one;
- single and three phase if possible.

## 2. Compare in preview mode

1. Open the app once with `?preview` at the end of its address (e.g. `http://localhost:5173/?preview`). Preview stays on in that browser until you open it with `?preview=off`.
2. In setup, choose the state, the bill's connected load and billing period, and the scheme box if it applies.
3. For each bill, compare the bill's own amounts with the engine. Two ways:
   - **In the app:** set the cycle so its projection equals the bill's units (start reading = the bill's previous reading, one reading = its present reading on the reader's date).
   - **Faster, in code:** add the bill to `test/states/<CODE>.test.ts` as a case. Use `computeGeneric(<CODE>, { billDate, units, months, connectedLoadW, scheme })` and compare with the bill's energy charge, fixed charge, customer charge and duty lines one by one.
4. Differences usually come from one of the file's `gaps`. Fix the data file (with the bill as the source), never the engine for one state.

## 3. Switch it on

When at least 5 bills match line by line (fuel surcharge aside, which changes monthly):
1. Add the state code to `VERIFIED_STATES` in `src/tariff/states/index.ts`.
2. Keep the bill cases in the state's test file, with personal details removed.
3. Run `npm test`, then deploy.

## Each April

Tariff orders usually change from 1 April. When the new order is out, add a new period to the state's file from it. Until then, the app automatically labels that state's figures "provisional".
