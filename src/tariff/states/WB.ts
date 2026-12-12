import type { StateTariffFile } from "../../engine/generic";

// West Bengal Domestic (Urban), Rate A(DM-U), WBSEDCL (excluding the erstwhile DPL area). Sources in docs/source/WB/.
// The order's slabs are QUARTERLY (102 / 78 / 120 / 300 / 300 / above 900 kWh). §3.3.10: on monthly billing the
// slabs are one third of the quarterly ones, which gives the monthly limits below.
export const WB: StateTariffFile = {
  state: "WB",
  discom: "WBSEDCL",
  regulator: "WBERC",
  billingMonths: 1,
  periods: [
    {
      effectiveFrom: "2025-04-01", // §3.3.6: from 1st April 2025 "till further order"
      effectiveTo: "2026-03-31",
      // Annexure-3B1 row 3, paise/kWh: 504, 633, 712, 752, 769, 922.
      groups: [{ maxUnits: null, slabs: [[34, 5.04], [60, 6.33], [100, 7.12], [200, 7.52], [300, 7.69], [null, 9.22]] }],
      fixed: { perKw: [[null, 30]] }, // Annexure-3B1: ₹30 per kVA per month (contract demand below 50 kVA)
    },
  ],
  sources: [
    {
      title: "WBERC Order for 2025-26 in Case TP-98/22-23 (WBSEDCL MYT 2023-24 to 2025-26), dated 20.03.2025",
      url: "https://wberc.gov.in/sites/default/files/TP_98_0.pdf",
      local: "docs/source/WB/WBERC-TP98-WBSEDCL-MYT-2023-26.pdf",
      pages: "§3.3.4-3.3.12 (pp.16-17), §3.4 (p.18), Annexure-3B1 (p.31), note to Annexure-3B2 (p.36). Scanned PDF, read from page images.",
    },
  ],
  gaps: [
    "No WBERC tariff order for WBSEDCL for 2026-27 was found on wberc.gov.in (checked 12.12.2026); the 2025-26 tariff continues 'till further order' (§3.3.6), so later bills show as provisional.",
    "WBSEDCL normally bills domestic consumers quarterly on quarterly slabs (three times the monthly limits here). The calculator handles only 1- or 2-month bills, so a quarterly bill cannot be computed directly; the monthly figures equal one third of a quarterly bill with the same per-month use.",
    "Fixed charge is per kVA of contract demand; the calculator uses the connected load in kW as kVA, with no rounding. How part-kVA is billed is not stated in the order.",
    "Electricity duty is extra (§3.3.11) and its rate is not in the order: not included.",
    "Rebates and other conditions carry over from the 2024-25 tariff order (§3.3.5), which was not read: not modelled.",
    "State free-power or subsidy schemes (e.g. for lifeline consumers) are not confirmed from an official document read: not modelled.",
  ],
  notes: [
    "Domestic (Rural) A(DM-R) per quarter: first 102 at 500, next 78 at 624, next 120 at 689, next 300 at 744, next 300 at 761, above 900 at 922 paise; ₹30/kVA/month.",
    "Life Line (Domestic) A(DM-LL): 0-75 kWh per quarter at 368 paise and ₹10/kVA/month, for eligible consumers only.",
    "Optional domestic ToD rate A(DM)T: 698 (06-17 h), 838 (17-23 h), 593 (23-06 h) paise, ₹30/kVA/month; not modelled.",
    "The erstwhile DPL area (Durgapur) keeps its own tariff (Annexure-3A1, Rate C(3)); CESC (Kolkata), IPCL and DVC have separate WBERC orders and differ.",
    "MVCA (WBERC's fuel and power-purchase adjustment) is extra.",
  ],
};
