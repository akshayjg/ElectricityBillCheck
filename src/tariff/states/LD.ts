import type { StateTariffFile } from "../../engine/generic";

// Lakshadweep LTDS-II domestic (Lakshadweep Electricity Department). Sources in docs/source/LD/.
const slabs = (r: number[]): [number | null, number][] => [[100, r[0]], [200, r[1]], [300, r[2]], [400, r[3]], [null, r[4]]];
const fixed = { perKw: [[null, 25]] as [number | null, number][], kwRounding: "ceil" as const }; // ₹25/kW/month or part thereof

export const LD: StateTariffFile = {
  state: "LD",
  discom: "Lakshadweep Electricity Department (LED)",
  regulator: "JERC (Goa & UTs)",
  billingMonths: 1,
  periods: [
    // Tariff Schedule (Part F, p.77) = Table 75; §5: approved tariff applies from 1 October 2025
    { effectiveFrom: "2025-10-01", effectiveTo: "2026-03-31", groups: [{ maxUnits: null, slabs: slabs([3.3, 4.95, 7.15, 9.35, 12.15]) }], fixed },
    { effectiveFrom: "2026-04-01", effectiveTo: "2027-03-31", groups: [{ maxUnits: null, slabs: slabs([3.55, 5.3, 7.7, 10.05, 13.05]) }], fixed },
  ],
  sources: [
    {
      title: "JERC Tariff Order: APR FY 2024-25, ARR & Tariff for Control Period FY 2025-26 to FY 2029-30, LED (19.09.2025, Petition 143/2025)",
      url: "https://jercuts.gov.in/wp-content/uploads/2025/09/Lakshadweep-MYT-order.pdf",
      local: "docs/source/LD/LED-MYT-TO-2025.pdf",
      pages: "Table 75 (pp.67-68); §5 revenue at approved tariff; Part F Tariff Schedule (p.77); LTDS-II and LT terms (pp.86-88)",
    },
  ],
  gaps: [
    "Slabs read as telescopic (the order's tariff principle 'telescopic tariff slabs'); the schedule itself does not say so explicitly.",
    "LTDS-II is 'demand based': billing demand is the higher of recorded MD and 85% of contract demand (LT terms §1); the engine uses sanctioned load rounded up to a whole kW.",
    "Fixed charge pro-rated when average supply is under 23 h/day (LT terms §1): not modelled.",
    "Electricity duty/taxes extra (LT terms): no rate in the order, not included.",
    "Billing assumed monthly; LT terms §1 doubles slabs and fixed charges for bi-monthly billing, which the engine does automatically with months: 2.",
    "Tariff before 01.10.2025 (FY 2024-25 rates) not modelled.",
  ],
  notes: [
    "Fuel and Power Purchase Cost Adjustment Surcharge, if applicable, is extra.",
    "LTDS-I (BPL connected-load based) and LTDS-III (domestic mixed) have their own rates; not modelled.",
  ],
};
