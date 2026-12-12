import type { StateTariffFile } from "../../engine/generic";

// Assam LT-II Domestic A (APDCL). Sources in docs/source/AS/.
export const AS: StateTariffFile = {
  state: "AS",
  discom: "APDCL",
  regulator: "AERC",
  billingMonths: 1,
  periods: [
    {
      effectiveFrom: "2026-04-01",
      effectiveTo: "2027-03-31", // order: "until replaced/modified"; FY 2026-27 assumed
      // Order Table 114 (p.210) / APDCL notice: rates after GoA targeted + tariff subsidy, which APDCL levies (Ch.10).
      // Telescopic: "First 120 kWh", "From 121–240", "Balance" (Ch.10 p.238).
      groups: [{ maxUnits: null, slabs: [[120, 4.25], [240, 6.3], [300, 7.2], [500, 7.4], [null, 8.19]] }],
      fixed: { perKw: [[null, 70]] }, // Ch.10 p.238: Rs 70/kW/month
    },
  ],
  sources: [
    { title: "AERC Tariff Order, APDCL Petition 20/2025 (True-up FY25, APR FY26, Revised ARR & Tariff FY 2026-27), 06.03.2026", url: "https://aerc.gov.in/orders/1772796025.pdf", local: "docs/source/AS/AERC-APDCL-tariff-order-FY2026-27.pdf", pages: "§7.4 Tables 113–114 (pp.207–210); Ch.10 Tariff Schedule (pp.236–239)" },
    { title: "APDCL Notice: Schedule of Tariff w.e.f. 01.04.2026", url: "https://www.apdcl.org/website/docs/acts_and_rules/TariffnoticeforFY2026-27.pdf", local: "docs/source/AS/APDCL-tariff-notice-FY2026-27.pdf", pages: "p.1, p.4" },
  ],
  gaps: [
    "Rates are the effective tariff after Govt. of Assam subsidy (letter PEL.590525/606, 20.12.2025). Without the subsidy the full-cost tariff applies: 5.99 (0–120), 7.29 (121–240), 8.19 (balance).",
    "Fixed-charge load rounding: order rounds connected load to the nearest kW (>0.5 up, <0.5 down); engine uses the exact load. Exactly x.5 kW not settled by the order.",
    "Electricity duty: order says tariff excludes taxes/duties (Ch.10 (c)); rate not in a document read, not included.",
    "Optional ToD for Domestic A (solar hours 09–17 at 80%, peak 17–22 at 120%) not modelled.",
    "Load ≥5 kW is Domestic B (6.75/6.95/7.74 effective) and ≤0.5 kW is Jeevan Dhara (3.35 effective, Rs 40/connection); not modelled.",
    "No free-power scheme found in the documents read.",
  ],
  notes: [
    "Fuel and power purchase price adjustment surcharge (FPPPA) is billed extra.",
    "Delayed payment surcharge 1.5% per month (Ch.10 (a)).",
    "Slab limits are per month; billing assumed monthly.",
  ],
};
