import type { DomesticTariff, StateTariffFile } from "../../engine/generic";

// Rajasthan LT-1 domestic (JVVNL, AVVNL, JdVVNL — one order for all three). Sources in docs/source/RJ/.
// The month's units pick General Domestic 1 (≤150), 2 (≤300), 3 (≤500) or 4 (>500); each is telescopic with the
// same energy rates, but the fixed charge per connection jumps with the category.
const rates: Omit<DomesticTariff, "effectiveFrom" | "effectiveTo"> = {
  groups: [
    { maxUnits: 150, slabs: [[50, 4.75], [150, 6.0]] },
    { maxUnits: 300, slabs: [[50, 4.75], [150, 6.0], [300, 7.0]] },
    { maxUnits: 500, slabs: [[50, 4.75], [150, 6.0], [500, 7.0]] },
    { maxUnits: null, slabs: [[50, 4.75], [150, 6.0], [500, 7.0], [null, 7.5]] },
  ],
  fixed: { perConnection: [[150, 150], [300, 300], [500, 500], [null, 800]] }, // ₹/connection/month
};

export const RJ: StateTariffFile = {
  state: "RJ",
  discom: "JVVNL / AVVNL / JdVVNL",
  regulator: "RERC",
  billingMonths: 1,
  periods: [
    { effectiveFrom: "2025-10-01", effectiveTo: "2026-03-31", ...rates }, // FY 2025-26 order §4.1.27, in force §4.7.12
    { effectiveFrom: "2026-04-01", effectiveTo: "2027-03-31", ...rates }, // FY 2026-27 order Annexure C: unchanged, §5.9.18
  ],
  sources: [
    {
      title: "RERC order: ARR, Tariff & Investment Plan FY 2025-26 of JVVNL, AVVNL, JdVVNL (Petitions 2303–2305/2025, 03.10.2025)",
      url: "https://rerc.rajasthan.gov.in/rerc-user-files/tariff-orders",
      local: "docs/source/RJ/RERC-discoms-tariff-order-FY2025-26.pdf",
      pages: "§4.1.27 (p.116–117); §4.7.12",
    },
    {
      title: "RERC order: True-up 2024-25, ARR, Tariff & Investment Plan FY 2026-27 of Discoms (Petitions 2378–2380/2025, 30.03.2026)",
      url: "https://rerc.rajasthan.gov.in/rerc-user-files/tariff-orders",
      local: "docs/source/RJ/RERC-discoms-tariff-order-FY2026-27.pdf",
      pages: "§5.1.4, §5.9.18 (p.231); Annexure C (p.333–334); Regulatory Surcharge table (p.339)",
    },
  ],
  gaps: [
    "Regulatory Surcharge (FY 2026-27 order p.339): ₹0.70/unit for homes using ≤100 units/month, ₹1.00/unit otherwise, and it includes FPPAS. The engine can't express a per-unit rate that depends on units, so it is left out.",
    "Electricity duty and urban cess are not in the orders: not included.",
    "Mukhyamantri Nishulk Bijli Yojana (free units for registered homes) is mentioned in the orders only as a DISCOM submission; its rules are not in an official document read, so no scheme is modelled.",
    "Some consumers are billed every two months (FY 2026-27 order §3.256) but the orders don't say which; monthly assumed, two-month bills double the limits.",
    "Orders are on the RERC site behind a form button (no direct PDF link); the URL given is the listing page.",
  ],
  notes: [
    "BPL, Astha card holders and Small Domestic: ₹4.75/unit for the first 50 units, ₹150/connection; units above 50 at the LT-1 slab rates (Annexure C note).",
    "HT domestic (DS/HT-1, contract demand >50 kVA): ₹6.50/unit + ₹300/kVA of billing demand.",
    "FY 2026-27 retained the FY 2025-26 domestic tariff unchanged (Annexure C 'Existing' = 'Approved').",
  ],
};
