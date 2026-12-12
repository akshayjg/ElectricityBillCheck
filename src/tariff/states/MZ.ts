import type { StateTariffFile } from "../../engine/generic";

// Mizoram LT Category-2 Domestic (P&ED Mizoram), Option-1 (non-ToD), subsidised tariff 'A'. Sources in docs/source/MZ/.
export const MZ: StateTariffFile = {
  state: "MZ",
  discom: "Power & Electricity Department, Govt. of Mizoram",
  regulator: "MZERC",
  billingMonths: 1,
  periods: [
    {
      effectiveFrom: "2026-04-01", // order para 14
      effectiveTo: "2027-03-31", // FY 2026-27; "in force until the next Tariff Order"
      groups: [{ maxUnits: null, slabs: [[100, 4.9], [200, 7.1], [null, 8.2]] }], // Appendix §2.2 Option-1: first 100 / next 100 / above 200
      fixed: { perKw: [[null, 50]], kwRounding: "exact", minKw: 0.5 }, // §2.2 a); §1.10: actual load, below 0.5 kW taken as 0.5 kW
      customer: [[null, 20]], // §7.1.1 a) meter rent, single-phase whole-current non-smart meter
      roundTotal: true, // §1.12 rounds each bill component to the nearest rupee
    },
  ],
  sources: [
    {
      title: "MZERC Tariff Order for P&ED Mizoram: True-up FY 2024-25, APR FY 2025-26, ARR & Retail Tariff FY 2026-27 (25.03.2026)",
      url: "https://mzerc.mizoram.gov.in/uploads/attachments/2026/03/7be5860da7dbbda3560a7e255caff169/ped-to-26-27-khp27mar26-evng-with-sign.pdf",
      local: "docs/source/MZ/PED-TO-FY2026-27.pdf",
      pages: "para 14 (p.8); Table 8.3 FCT (p.154); Appendix §1.10, §1.12, §1.16-1.17 (pp.234-237); §2.2 (pp.240-241); §6.1, §7.1.1 (pp.255-256)",
    },
  ],
  gaps: [
    "Rounding: Appendix §1.12 rounds EACH component (energy, fixed, meter rent) to the nearest rupee; the engine rounds only the total, so bills can differ by ₹1.",
    "Meter rent assumed ₹20 (single-phase non-smart, §7.1.1). Three-phase ₹35; smart meters ₹50 single-phase / ₹60 three-phase.",
    "Billing periods longer than 30 days (smart-meter rollout) are pro-rated by P&ED in practice (objections 8-10, pp.28-29); the engine uses whole-month slabs.",
    "Smart prepaid consumers: same tariff on a daily pro-rata basis with a 2% rebate (§6.1); rebate not modelled.",
    "Electricity duty/taxes not in the order (§1.17: payable extra): not included.",
    "If the State subsidy is not received, P&ED may bill Full Cost Tariff 'B' (§1.16; Table 8.3 domestic LT 7.67 / 14.61 / 14.71); not modelled.",
  ],
  notes: [
    "Monthly billing. Fuel and power purchase cost adjustment (Chapter 10), if levied, is extra.",
    "Domestic rates are unchanged from FY 2025-26 (Table 2.2 'existing' column), but only the FY 2026-27 order was read.",
    "Option-2 ToD tariff (₹5.00 normal / ₹6.35 peak / ₹3.85 night) applies only after metering is in place and on request; not modelled.",
    "Kutir Jyoti: ₹25/connection, ₹2.55 first 20 kWh, ₹3.55 above (§2.1); not modelled. Mizoram's regulator is now MZERC (formerly JERC for Manipur & Mizoram).",
  ],
};
