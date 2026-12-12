import type { StateTariffFile } from "../../engine/generic";

// Manipur LT Category-2 Domestic (MSPDCL), Option-1 (non-ToD), subsidised tariff 'A'. Sources in docs/source/MN/.
export const MN: StateTariffFile = {
  state: "MN",
  discom: "MSPDCL",
  regulator: "MnERC",
  billingMonths: 1,
  periods: [
    {
      effectiveFrom: "2026-05-01", // order para 17
      effectiveTo: "2027-03-31", // FY 2026-27; "in force until the next Tariff Order"
      groups: [{ maxUnits: null, slabs: [[100, 5.36], [200, 6.25], [null, 7.1]] }], // §12.3.1 B: first 100 / next 100 / above 200
      fixed: { perKw: [[null, 65]], kwRounding: "exact", minKw: 0.5 }, // §12.3.1 A; §12.1.11: actual load, below 0.5 kW taken as 0.5 kW
      customer: [[null, 10]], // §12.7.1(a) meter rent, single-phase whole-current non-prepaid meter
      roundTotal: true, // §12.1.12 rounds each bill component to the nearest rupee
    },
  ],
  sources: [
    {
      title: "MnERC Tariff Order for MSPDCL: True-up FY 2024-25, APR FY 2025-26, ARR & Retail Tariff FY 2026-27 (14.05.2026, Petition 2 of 2025-26)",
      url: "https://mnerc.mn.gov.in/wp-content/uploads/2026/05/MSPDCL-Tariff-Order-FY-2026-27_compressed.pdf",
      local: "docs/source/MN/MSPDCL-TO-FY2026-27.pdf",
      pages: "para 17 (p.6); Table 8-2 (pp.120-121); §12.1.11-12.1.16 (pp.146-149); §12.3.1 (pp.151-152); §12.7.1-12.7.3 (pp.163-164)",
    },
    {
      title: "MnERC Corrigendum to the MSPDCL Tariff Order (17.06.2026): only §12.7.4 pole/tower charges changed",
      url: "https://mnerc.mn.gov.in/wp-content/uploads/2026/06/Corrigendum_TariffOrderFY26-27.pdf",
      local: "docs/source/MN/Corrigendum-TO-FY2026-27.pdf",
    },
  ],
  gaps: [
    "Rounding: §12.1.12 rounds EACH component (energy, fixed, meter rent) to the nearest rupee; the engine rounds only the total, so bills can differ by ₹1.",
    "Meter rent assumed ₹10 (single-phase whole-current postpaid, §12.7.1). Three-phase ₹20; prepaid ₹20/₹40 (§12.7.2); smart meter ₹40/₹60 (§12.7.3).",
    "Electricity duty/taxes not in the order (§12.1.16: payable extra): not included.",
    "If the State subsidy is not received, MSPDCL may bill Full Cost Tariff 'B' (§12.1.15); FCT domestic rates not modelled.",
    "Earlier FY 2025-26 rates (5.10/5.95/6.75) apply before 01.05.2026 but that order was not read, so no period is given for it.",
  ],
  notes: [
    "Monthly billing (§12.1.11). Fuel and power purchase cost adjustment, if levied, is extra.",
    "Option-2 ToD tariff (§12.3.1 table: peak 110%, solar hours 80% of normal) applies only once metering/billing systems are in place; not modelled.",
    "Kutir Jyoti connections: ₹25/kW fixed, ₹2.10/kWh up to 45 kWh per 3 months (Table 8-2); not modelled.",
    "Manipur's regulator is now MnERC (formerly JERC for Manipur & Mizoram).",
  ],
};
