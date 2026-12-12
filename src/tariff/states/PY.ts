import type { DomesticTariff, StateTariffFile } from "../../engine/generic";

// Puducherry LTDS-II domestic (Electricity Department, Government of Puducherry). Sources in docs/source/PY/.
// JERC MYT order 24-09-2025: Table 9-1 (FY 2025-26) and Table 9-2 (FY 2026-27) give the same LTDS-II rates.
const rates: Omit<DomesticTariff, "effectiveFrom" | "effectiveTo"> = {
  groups: [{ maxUnits: null, slabs: [[100, 2.9], [200, 4.2], [300, 6.2], [400, 7.7], [null, 7.9]] }], // ₹/kWh, monthly slabs
  fixed: { perKw: [[null, 35]], kwRounding: "ceil" }, // "Rs. 35.00/kW or part thereof per month"
  // Not electricity duty: the 10% Regulatory Surcharge on energy + demand charges (order §6.2.5), which the engine
  // computes the same way. Electricity duty itself is not in the order.
  duty: { kind: "pctEnergyFixed", value: 10 },
};

export const PY: StateTariffFile = {
  state: "PY",
  discom: "Electricity Department, Puducherry (PED)",
  regulator: "JERC (Goa & UTs)",
  billingMonths: 2,
  periods: [
    { effectiveFrom: "2025-10-01", effectiveTo: "2026-03-31", ...rates }, // order para 11: in force from 1st October 2025
    { effectiveFrom: "2026-04-01", effectiveTo: "2027-03-31", ...rates }, // Table 9-2 FY 2026-27: LTDS-II unchanged
  ],
  sources: [
    { title: "JERC Order (Petition 139/2025, 24-09-2025): True-up FY 2023-24, APR FY 2024-25, ARR and Retail Tariff for MYT FY 2025-26 to FY 2029-30, Electricity Department of Puducherry", url: "https://jercuts.gov.in/wp-content/uploads/2025/09/PED_TARIFF_ORDER_True-up-for-the-FY-2023-24-APR-for-FY-2024-25-and-ARR-and-Determination-of-Retail-Tariff-for-FY-2025-25-to-FY-2029-30.-D-O-O-24_09_2025.pdf", local: "docs/source/PY/JERC-PED-MYT-tariff-order-2025-24-09-2025.pdf", pages: "para 11 (p.20); §6.2.5 (p.211); Tables 9-1, 9-2 (pp.241–243); §9.2 LTDS-II (pp.251–252); LT terms 1, 2, 4 (p.260)" },
    { title: "JERC Order (Petition 171/2026, 14-05-2026): True-up FY 2024-25, PED — confirms FY 2026-27 tariff is the MYT order's", url: "https://jercuts.gov.in/wp-content/uploads/2026/05/Final-Order-PED-2024-25_14-05-2026.pdf", local: "docs/source/PY/JERC-PED-trueup-FY2024-25-order-14-05-2026.pdf", pages: "§2.2.1 (pp.17–18)" },
    { title: "CGRF Puducherry, C.C. No.155/2022 (18-10-2022): consumer complaint about PED's bi-monthly bills", url: "https://electricity.py.gov.in/sites/default/files/CC%20155%20of%202022.pdf", local: "docs/source/PY/CGRF-PED-CC155-2022-bimonthly-billing.pdf" },
  ],
  gaps: [
    "Regulatory Surcharge (10% of energy + demand charges, order §6.2.5) is carried in the engine's `duty` field; electricity duty is not in the order and is not included.",
    "Regulatory Surcharge is set for FY 2025-26 and FY 2026-27 'or till further Orders'; assumed to apply through 31-03-2027.",
    "LTDS-II fixed charge is demand based: billing demand = max(recorded maximum demand, 85% of contract demand) (LT terms §1). Modelled on connected load with part of a kW counted as a whole kW.",
    "Bi-monthly billing: the order allows for it (LT terms §1 doubles slabs and demand charges) and a 2022 CGRF case shows PED issues two-month bills, but no current document confirming the cycle for all domestic consumers was found.",
    "Demand charge is pro-rated in months with average supply under 23 hours/day (LT terms §1): not modelled.",
  ],
  notes: [
    "FPPCA surcharge is extra (order Chapter 8, LT terms §2).",
    "LTDS-I (BPL, load ≤250 W, ≤100 units/month: ₹10/connection + ₹2.30/kWh FY 2025-26, ₹2.65 FY 2026-27) and LTDS-III (domestic premises partly used for shops/offices) are separate categories, not modelled.",
  ],
};
