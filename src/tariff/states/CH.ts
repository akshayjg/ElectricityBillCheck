import type { DomesticTariff, StateTariffFile } from "../../engine/generic";

// Chandigarh LTDS-II domestic (CPDL). Sources in docs/source/CH/.
// Table 121 (§8.1, p.149): LTDS-II slabs per month, telescopic (§4 tariff principles); ₹/kW or part thereof per month.
const ltds2 = (first: number): Omit<DomesticTariff, "effectiveFrom" | "effectiveTo"> => ({
  groups: [{ maxUnits: null, slabs: [[100, first], [200, 3.75], [300, 4.8], [400, 5.0], [null, 5.4]] }],
  fixed: { perKw: [[null, 30]], kwRounding: "ceil" },
});

export const CH: StateTariffFile = {
  state: "CH",
  discom: "CPDL (Chandigarh Power Distribution Ltd)",
  regulator: "JERC (Goa & UTs)",
  billingMonths: 1, // true-up order 17.06.2026 §2.2.6: monthly billing for all categories from January 2026
  periods: [
    { effectiveFrom: "2025-11-01", effectiveTo: "2026-03-31", ...ltds2(2.8) }, // p.116: approved tariff applies from 1 Nov 2025
    { effectiveFrom: "2026-04-01", effectiveTo: "2027-03-31", ...ltds2(2.95) }, // FY 2026-27 column of the same table
  ],
  sources: [
    {
      title: "JERC Tariff Order, ARR & Retail Tariff for 4th MYT Control Period FY 2025-26 to FY 2029-30, CPDL (Petition 150/2025, 30.10.2025)",
      url: "https://jercuts.gov.in/wp-content/uploads/2025/10/Chandigarh-MYT-order-Final.pdf",
      local: "docs/source/CH/JERC-Chandigarh-MYT-order-2025.pdf",
      pages: "Table 121 p.149; §8.2 pp.152–154; LT terms pp.160–161; effective date p.116",
    },
    {
      title: "JERC True-up Order FY 2024-25 (01.02.2025–31.03.2025), CPDL (Petition 166/2026, 17.06.2026)",
      url: "https://jercuts.gov.in/wp-content/uploads/2026/06/CPDL-2-Months.pdf",
      local: "docs/source/CH/JERC-CPDL-trueup-FY2024-25.pdf",
      pages: "§2.2.6 (monthly billing); no regulatory surcharge in FY 2026-27",
    },
  ],
  gaps: [
    "Fixed charge is levied on billing demand = max(recorded maximum demand, 85% of contract demand) (LT terms 1); the engine uses the full sanctioned load, rounded up to a whole kW.",
    "Electricity duty and other levies are extra (LT terms 4) and their rates were not in the documents read: not included.",
    "Fixed charge is pro-rated when supply averages under 23 h/day (LT terms 1): not modelled.",
    "The MYT order also lists rates for FY 2027-28 to FY 2029-30 (e.g. fixed ₹40/kW, first slab ₹3.05 in FY 2027-28); not added as they may be revised in annual reviews.",
  ],
  notes: [
    "FPPCA surcharge is extra (LT terms 2).",
    "LTDS-I (BPL, load ≤250 W, ≤100 units: ₹30/connection, ₹2.90/kWh in FY 2026-27) and LTDS-III (domestic premises partly used for shops/clinics: slightly higher rates) are not covered.",
    "CPDL took over from the Electricity Wing of the Engineering Department (EWEDC) on 01.02.2025; bills before 01.11.2025 used the older EWEDC tariff.",
    "If bimonthly billing is used, slabs and fixed charges double (LT terms 1); the engine does this for two-month bills.",
  ],
};
