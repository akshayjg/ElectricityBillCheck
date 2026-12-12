import type { Group, StateTariffFile } from "../../engine/generic";

// Tamil Nadu LT I-A domestic (TNPDCL). Sources in docs/source/TN/.
// Rates are what the consumer pays after the Government subsidy, which TNERC fixes in its subsidy orders;
// the free units apply to every LT I-A home, so they are built into the slabs, not a `scheme`.
// The bill's units pick the group (Order 4 of 2026 §I (a)–(d)); limits below are per month, bills are two-monthly.
const over250: Group = { // §I (d): 251+ units/month (501+ for two months) — free 100 units/2 months only
  maxUnits: null,
  slabs: [[50, 0], [200, 4.7], [250, 6.3], [300, 8.4], [400, 9.45], [500, 10.5], [null, 11.55]],
};

export const TN: StateTariffFile = {
  state: "TN",
  discom: "TNPDCL",
  regulator: "TNERC",
  billingMonths: 2,
  periods: [
    {
      // Order 4 of 2026 pp.7–9: "tariff ... payable by Domestic consumers with effect from 01-07-2025"
      effectiveFrom: "2025-07-01",
      effectiveTo: "2026-05-09",
      groups: [
        { maxUnits: 50, slabs: [[50, 0]] }, // (a) up to 100 units/2 months: nil
        { maxUnits: 100, slabs: [[50, 0], [100, 2.35]] }, // (b) 101–200/2 months
        { maxUnits: 250, slabs: [[50, 0], [100, 2.35], [200, 4.7], [250, 6.3]] }, // (c) 201–500/2 months
        over250,
      ],
    },
    {
      // Order 5 of 2026 (G.O.(Ms) No.50, 10-05-2026): 200 units/2 months free when the bill is ≤500 units/2 months;
      // above 500 the old structure stays. TO 7 of 2026 (from 01-07-2026) leaves the payable tariff unchanged.
      effectiveFrom: "2026-05-10",
      effectiveTo: "2027-03-31",
      groups: [
        { maxUnits: 250, slabs: [[100, 0], [200, 4.7], [250, 6.3]] },
        over250,
      ],
    },
  ],
  sources: [
    { title: "TNERC Suo-motu Tariff Order No.7 of 2026 (07-12-2026), Determination of Tariff for Distribution FY 2026-27", url: "https://tnerc.tn.gov.in/Orders/files/TO-Suo-motu%20O071220261822.pdf", local: "docs/source/TN/TNERC-suo-motu-7-2026-tariff-FY2026-27.pdf", pages: "§2.1.3, §2.3 (pp.13–16), §3.2.2 (p.38)" },
    { title: "TNERC Order No.4 of 2026 (27-04-2026), Provisional Tariff Subsidy Order FY 2026-27", url: "https://tnerc.tn.gov.in/Orders/files/TO-Order%20No%20280420261156.pdf", local: "docs/source/TN/TNERC-order-4-2026-provisional-subsidy.pdf", pages: "pp.5–9, section I Domestic LT I-A" },
    { title: "TNERC Order No.5 of 2026 (26-05-2026), Additional Tariff Subsidy for 200 free units bimonthly", url: "https://tnerc.tn.gov.in/Orders/files/TO-Order%20No%20270520261449.pdf", local: "docs/source/TN/TNERC-order-5-2026-additional-subsidy.pdf", pages: "pp.1–3" },
  ],
  gaps: [
    "Payable rates come from the subsidy orders (Order 4 table 'Payable by consumer'); the Commission-determined tariff before subsidy is higher (TO 7 of 2026 §3.2.2: 5.10 / 6.90 / 9.10 / 10.30 / 11.45 / 12.60 ₹/unit).",
    "Order 5 gives no payable-rate table for the 200-free-units rule; slabs from 10-05-2026 are Order 4's payable rates with the 101–200 (bimonthly) slab made free, as Order 5's subsidy table describes.",
    "TO 7 of 2026 sets the tariff from 01-07-2026 'until further orders'; the period is ended at 31-03-2027 (end of the subsidy orders' year).",
    "Electricity tax (Tamil Nadu Electricity (Taxation on Consumption) Act) not in the orders read: not included.",
    "Rates before 01-07-2025 (earlier tariff/subsidy orders) not read.",
  ],
  notes: [
    "No fixed charge for LT I-A (TO 7 of 2026 §3.2.2: 'Nil').",
    "Bills are two-monthly; all slab limits are the order's monthly figures, doubled for a two-month bill.",
    "Handloom weavers' homes get 300 free units bimonthly (Order 4 of 2026 §VI): not modelled.",
    "TO 7 of 2026 raised the Commission-determined tariff by 3.48% from 01-07-2026, but the Government absorbs it for domestic consumers, so the payable tariff is unchanged.",
  ],
};
