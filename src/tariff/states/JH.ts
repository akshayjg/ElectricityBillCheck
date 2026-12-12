import type { StateTariffFile } from "../../engine/generic";

// Jharkhand Domestic Service – Urban (JBVNL). Sources in docs/source/JH/.
export const JH: StateTariffFile = {
  state: "JH",
  discom: "JBVNL",
  regulator: "JSERC",
  billingMonths: 1,
  periods: [
    {
      effectiveFrom: "2026-04-01", // Chapter 13: "Tariff schedule applicable from 01.04.2026"
      effectiveTo: "2027-03-31",
      // Chapter 13, Domestic Service – Urban: ₹7.40/kWh on all units, ₹100 per connection per month.
      groups: [{ maxUnits: null, slabs: [[null, 7.4]] }],
      fixed: { perConnection: [[null, 100]] },
    },
  ],
  sources: [
    {
      title: "JSERC Order on True-up FY 2024-25, APR FY 2025-26, MYT ARR FY 2026-27 to 2030-31 and Tariff FY 2026-27 for JBVNL (25.03.2026)",
      url: "https://jserc.org/pdf/tariff_order/JBVNL-2026.pdf",
      local: "docs/source/JH/JSERC-JBVNL-order-FY2026-27.pdf",
      pages: "tariff table p.325; Chapter 13 Domestic Service pp.328-329; Chapter 14 Clauses II, III, VIII, IX, XI (pp.345-348)",
    },
  ],
  gaps: [
    "Electricity duty: Clause II says the tariff excludes State Electricity Duty; the rate is not in the order: not included.",
    "Free power: the order records the State's 'Mukhyamantri Urja Khushhali Yojana' (resolution 1634 dated 30.08.2024 waived arrears of DS consumers using up to 200 units), but no government document on the ongoing 200-unit free-power scheme was read: not modelled.",
    "Fixed charge is recovered only in proportion to hours of supply below 21 hours/day (Clause XI); not modelled.",
    "Rebates not modelled: prompt payment (per JSERC Distribution Tariff Regulations 2025, cl. 10.80, rate not in the order), 3% of energy charge for prepaid meters (Clause IX), delayed-billing rebate (Clause X).",
  ],
  notes: [
    "Domestic Service – Rural (areas outside Nagar Nigam/Parishad/Panchayat) is ₹7.20/kWh and ₹75/connection/month; DS-HT (single-point housing colonies) ₹7.20/kVAh and ₹150/kVA/month.",
    "The domestic schedule also applies to any connection up to 5 kW used for mixed purposes (except streetlights and agriculture).",
    "JSERC tariffs are ceiling tariffs; JBVNL may charge less.",
    "Other licensees in Jharkhand (Tata Steel UISL in Jamshedpur, DVC, SAIL Bokaro) have their own JSERC tariff orders and differ.",
    "Bills are monthly. Fuel and power-purchase cost adjustment, if levied, is extra.",
  ],
};
