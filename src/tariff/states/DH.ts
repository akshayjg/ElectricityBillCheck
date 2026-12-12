import type { DomesticTariff, StateTariffFile } from "../../engine/generic";

// DNH & DD LTDS-II domestic (DNH and DD Power Distribution Corporation Ltd). Sources in docs/source/DH/.
const slabs = (r: number[]): [number | null, number][] => [[100, r[0]], [200, r[1]], [300, r[2]], [400, r[3]], [null, r[4]]];
const fixed: DomesticTariff["fixed"] = { perKw: [[null, 10]], kwRounding: "ceil" }; // ₹10/kW or part thereof per month
const fy27 = slabs([1.85, 2.5, 3.15, 3.25, 3.8]); // Table 10-1, FY 2026-27

export const DH: StateTariffFile = {
  state: "DH",
  discom: "DNH and DD Power Distribution Corporation Ltd (DNHDDPDCL)",
  regulator: "JERC (Goa & UTs)",
  billingMonths: 1,
  periods: [
    // MYT order §6.4: revised schedule from 1 Oct 2025, plus 5% Regulatory Surcharge for FY 2025-26 (6 months) and FY 2026-27
    { effectiveFrom: "2025-10-01", effectiveTo: "2026-03-31", groups: [{ maxUnits: null, slabs: slabs([1.7, 2.5, 3.1, 3.2, 3.75]) }], fixed, surcharge: { pctEnergyFixed: 5 } },
    { effectiveFrom: "2026-04-01", effectiveTo: "2026-06-30", groups: [{ maxUnits: null, slabs: fy27 }], fixed, surcharge: { pctEnergyFixed: 5 } },
    // True-up order §4.4: further 3.77% from 1 Jul 2026, total 8.77% up to 31 Mar 2027
    { effectiveFrom: "2026-07-01", effectiveTo: "2027-03-31", groups: [{ maxUnits: null, slabs: fy27 }], fixed, surcharge: { pctEnergyFixed: 8.77 } },
  ],
  sources: [
    {
      title: "JERC Tariff Order: True-up FY 2023-24, APR FY 2024-25, ARR & Tariff for MYT Control Period FY 2025-26 to FY 2029-30, DNHDDPDCL (25.09.2025, Petition 145/2025)",
      url: "https://jercuts.gov.in/wp-content/uploads/2025/09/dnhddpdcl-ready-to-upload-order-1.pdf",
      local: "docs/source/DH/dnhddpdcl-ready-to-upload-order-1.pdf",
      pages: "PDF pages: §6.4 (176, 187); Table 10-1 Tariff Schedule (220); LTDS-II (224); LT terms 1-4 (231-232)",
    },
    {
      title: "JERC True-up Order FY 2024-25, DNHDDPDCL (16.06.2026, Petition 165 of 2026): regulatory surcharge 8.77% from 01.07.2026",
      url: "https://jercuts.gov.in/wp-content/uploads/2026/06/DNHDDPDCL_Order_16Jun26.pdf",
      local: "docs/source/DH/DNHDDPDCL-Order-16Jun26.pdf",
      pages: "PDF pages: §4.4, Table 4-5 (98-99)",
    },
  ],
  gaps: [
    "Regulatory Surcharge is levied 'over and above the approved tariff'; the base is assumed to be energy + fixed charges.",
    "Slabs read as telescopic (the order's tariff principle 'telescopic tariff slabs'); the schedule itself does not say so explicitly.",
    "LTDS-II is 'demand based': billing demand is the higher of recorded MD and 85% of contract demand (LT terms §1); the engine uses sanctioned load rounded up to a whole kW.",
    "Electricity duty/taxes extra (LT terms §4): no rate in the order, not included.",
    "Billing assumed monthly; LT terms §1 doubles slabs and fixed charges for bi-monthly billing, which the engine does automatically with months: 2.",
    "Tariff before 01.10.2025 not modelled.",
  ],
  notes: [
    "Fuel and Power Purchase Cost Adjustment Surcharge (FPPCAS), if applicable, is extra (LT terms §2).",
    "LTDS-I (BPL ≤250 W) and LTDS-III (domestic mixed) have their own rates; not modelled.",
    "The 8.77% surcharge is to be levied only up to 31.03.2027 (true-up order Table 4-5).",
  ],
};
