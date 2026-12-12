import type { StateTariffFile } from "../../engine/generic";

// Maharashtra MSEDCL LT I(B) Residential. Sources in docs/source/MH/.
// Per-unit rate = energy charge + wheeling charge (both billed per kWh), telescopic (MYT order §7.13.59, §7.15).
export const MH: StateTariffFile = {
  state: "MH",
  discom: "MSEDCL (Mahavitaran)",
  regulator: "MERC",
  billingMonths: 1,
  periods: [
    {
      // Review order Annexure II p. 94: FY 2025-26 tariff effective 1 July 2025 (EC + 1.47 wheeling).
      effectiveFrom: "2025-07-01",
      effectiveTo: "2026-03-31",
      groups: [{ maxUnits: null, slabs: [[100, 5.75], [300, 12.57], [500, 16.85], [null, 19.15]] }],
      fixed: { perConnection: [[null, 130]] }, // single phase, ₹/connection/month
    },
    {
      // Review order Annexure II p. 95: FY 2026-27 effective 1 April 2026 (EC + 1.60 wheeling).
      effectiveFrom: "2026-04-01",
      effectiveTo: "2027-03-31",
      groups: [{ maxUnits: null, slabs: [[100, 5.56], [300, 12.4], [500, 16.63], [null, 19.13]] }],
      fixed: { perConnection: [[null, 130]] },
    },
  ],
  sources: [
    {
      title: "MERC Order in Case No. 75 of 2025 (Review of MSEDCL MYT Order, post-remand), 25.03.2026",
      url: "https://www.mahadiscom.in/wp-content/uploads/2026/07/Tariff-Order_Case-No.-75-of-2025-dated-25th-March-2026.pdf",
      local: "docs/source/MH/MERC-Case75-2025-review-order-25Mar2026.pdf",
      pages: "Annexure II pp. 94–95; §18.13 Table 8 (ToD); §26, operative Order ¶2–3 (p. 90)",
    },
    {
      title: "MERC MYT Order for MSEDCL, Case No. 217 of 2024 (FY 2025-26 to FY 2029-30), 28.03.2025",
      url: "https://www.mahadiscom.in/consumer/wp-content/uploads/2025/08/MSEDCL-MYT-Order_Case_no_217-of-2024.pdf",
      local: "docs/source/MH/MERC-MYT-order-Case217-2024.pdf",
      pages: "§7.13.59 and §7.15 (telescopic residential tariff)",
    },
  ],
  gaps: [
    "Three-phase connections pay ₹430 (FY26) / ₹435 (FY27) per month instead of ₹130; the engine cannot pick by phase, so ₹130 is used.",
    "Rounding in the tables: FY26 0–100 prints a total of 5.74 but EC 4.28 + wheeling 1.47 = 5.75; FY27 301–500 prints 16.64 but 15.03 + 1.60 = 16.63. The sum of the two billed components is used.",
    "Electricity duty and tax on sale of electricity (Maharashtra state levies) are not in the orders: not included.",
    "Smart-meter ToD rebate for residential solar hours 09:00–17:00 (₹0.80/unit FY26, ₹0.85/unit FY27; review order Table 8) not modelled.",
    "April–June 2025 (before the review tariff took effect) not covered; the orders do not give a simple residential table for it.",
    "Monthly billing assumed (all charges are per month in the order); not separately confirmed.",
  ],
  notes: [
    "Fuel Adjustment Charge (FAC) is extra.",
    "LT I(A) BPL: ₹35/connection/month and ₹1.48/unit (FY27) — not modelled.",
    "The review order (Annexure II) also sets rates for FY 2027-28 to FY 2029-30; add them as later periods if wanted. Other Maharashtra licensees (Adani, Tata Power, BEST in Mumbai) have their own orders and differ.",
  ],
};
