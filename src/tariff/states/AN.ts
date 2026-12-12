import type { StateTariffFile } from "../../engine/generic";

// Andaman & Nicobar LTDS-II domestic (Electricity Department, A&N Administration). Sources in docs/source/AN/.
const slabs = (r: number[]): [number | null, number][] => [[100, r[0]], [200, r[1]], [300, r[2]], [400, r[3]], [null, r[4]]];

export const AN: StateTariffFile = {
  state: "AN",
  discom: "Electricity Department, A&N Administration (ED-A&N)",
  regulator: "JERC (Goa & UTs)",
  billingMonths: 1,
  periods: [
    // Table 123 (Chapter 7); §6.2: approved tariff applies from 1 November 2025
    {
      effectiveFrom: "2025-11-01",
      effectiveTo: "2026-03-31",
      groups: [{ maxUnits: null, slabs: slabs([3.7, 7.0, 10.0, 11.0, 12.0]) }],
      fixed: { perKw: [[null, 30]], kwRounding: "ceil" }, // ₹30/kW/month or part thereof
    },
    {
      effectiveFrom: "2026-04-01",
      effectiveTo: "2027-03-31",
      groups: [{ maxUnits: null, slabs: slabs([4.2, 7.5, 10.9, 11.9, 12.9]) }],
      fixed: { perKw: [[null, 35]], kwRounding: "ceil" }, // ₹35/kW/month or part thereof
    },
  ],
  sources: [
    {
      title: "JERC Order: True-up FY 2021-22, APR FY 2024-25, ARR & Retail Tariff for 4th MYT Control Period FY 2025-26 to FY 2029-30, ED-A&N (28.10.2025, Petition 151/2025)",
      url: "https://jercuts.gov.in/wp-content/uploads/2025/10/ED-AN_TARIFF_ORDER_True-up-for-the-FY-2021-22-APR-for-FY-2024-25-and-ARR-and-Determination-of-Retail-Tariff-for-FY-2025-26-to-FY-2029-30.-D-O-O-28_10_2025.pdf",
      local: "docs/source/AN/EDAN-MYT-TO-2025-30.pdf",
      pages: "Table 119 (p.140); §6.2 (p.147); Table 123 (p.151); §7 LTDS-II and LT terms 1-4 (pp.156-162)",
    },
    {
      title: "JERC Review Order, Petition 184/2026 in 151/2025 (15.06.2026): GFA/ARR of FY 2021-22 only, tariff unchanged",
      url: "https://jercuts.gov.in/wp-content/uploads/2026/06/Final-Order-for-Pt_No-184-of-2026-dated-15_06_2026.pdf",
      local: "docs/source/AN/Order-Pt184-2026.pdf",
    },
  ],
  gaps: [
    "Slabs read as telescopic (the order's tariff principle §6 'telescopic tariff slabs'); the schedule itself does not say so explicitly.",
    "LTDS-II is 'demand based': billing demand is the higher of recorded MD and 85% of contract demand (LT terms §1); the engine uses sanctioned load rounded up to a whole kW.",
    "Fixed charge pro-rated when average supply is under 23 h/day (LT terms §1): not modelled.",
    "Electricity duty/taxes extra (LT terms §4): no rate in the order, not included.",
    "Billing assumed monthly; LT terms §1 doubles slabs and fixed charges for bi-monthly billing, which the engine does automatically with months: 2.",
    "Tariff before 01.11.2025 (FY 2024-25 rates) not modelled.",
  ],
  notes: [
    "Fuel and Power Purchase Cost Adjustment Surcharge (FPPCAS), if applicable, is extra (LT terms §2).",
    "LTDS-I (BPL, ≤250 W, ≤100 units) and LTDS-III (domestic mixed) have their own rates; not modelled.",
  ],
};
