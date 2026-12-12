import type { StateTariffFile } from "../../engine/generic";

// Nagaland Category 'A' Domestic, postpaid (Department of Power, Nagaland). Sources in docs/source/NL/.
export const NL: StateTariffFile = {
  state: "NL",
  discom: "Department of Power, Govt. of Nagaland (DPN)",
  regulator: "NERC (Nagaland)",
  billingMonths: 1,
  periods: [
    {
      effectiveFrom: "2025-04-01", // order para 13
      effectiveTo: "2026-03-31", // FY 2025-26 tariff; "in force till the next Tariff Order"
      // Table 8.3 "under Telescopic billing": 0-30 / 31-100 / 101-250 / >250 kWh
      groups: [{ maxUnits: null, slabs: [[30, 5.9], [100, 6.4], [250, 7.15], [null, 7.8]] }],
      minimum: { perKw: 200 }, // Table 8.3: urban ₹200/kW of contract demand or part thereof (rural ₹150)
      customer: [[null, 30]], // Table 8.3 note: public lighting ₹10/connection/month + Table 8.5 C(i): single-phase meter rent ₹20
    },
  ],
  sources: [
    {
      title: "NERC MYT Order: True-up FY 2023-24, APR FY 2024-25, MYT ARR FY 2025-26 to 2029-30 and Retail Tariff FY 2025-26 for DPN (28.03.2025)",
      url: "http://www.nerc.org.in/images/doc/TRUE_UP_FY_2022-23_APR_FY_2024-25_.pdf",
      local: "docs/source/NL/NERC-MYT-TO-FY2025-26.pdf",
      pages: "para 13 (p.3); §8.2.3 Table 8.3 (pp.95-97); Table 8.4 (p.98); Table 8.5 (p.99); Table 8.6 (p.100); §8.2.7 ToD (pp.101-102)",
    },
  ],
  gaps: [
    "nerc.org.in was unreachable (connection refused/timed out); the order was retrieved from the Internet Archive copy of that official URL (snapshot 2026-02-11).",
    "A FY 2026-27 order is pending or unseen: DPN's petition 02/2026-27 proposed new tariffs w.e.f. 01.10.2026 (hearing 10.09.2026); no order could be retrieved, so bills from April 2026 are provisional.",
    "Minimum charge modelled at the urban ₹200/kW (rural ₹150/kW, not modelled), on connected load in place of contract demand; whether public lighting and meter rent count towards the minimum is not stated (the engine counts them).",
    "Meter rent assumed ₹20 (single-phase LT). Three-phase ₹50 (whole current) / ₹100 (CT operated).",
    "Electricity duty: not in the order; not included.",
    "If the State subsidy is not received, Full Cost Tariff may be billed (Table 8.4: 14.10 / 14.50 / 14.65 / 14.85); not modelled.",
  ],
  notes: [
    "Monthly billing (Table 8.5 G). Fuel and power purchase cost adjustment (Chapter 11), if levied, is extra.",
    "Prepaid-metered domestic consumers pay a flat ₹5.75/kWh on all units (Table 8.6); not modelled.",
    "ToD for domestic (peak +10%, solar hours -20%) provisionally approved for smart-metered consumers (§8.2.7); not modelled.",
    "Urban and rural domestic energy rates are the same; only the minimum charge differs.",
  ],
};
