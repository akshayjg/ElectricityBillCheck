import type { StateTariffFile } from "../../engine/generic";

// Meghalaya Domestic LT (MePDCL). Sources in docs/source/ML/.
export const ML: StateTariffFile = {
  state: "ML",
  discom: "MePDCL",
  regulator: "MSERC",
  billingMonths: 1,
  periods: [
    {
      effectiveFrom: "2026-04-01", // §10.1.1
      effectiveTo: "2027-03-31",
      // §9.1.1(ii) p.104: First 100 units 5.00, Next 100 units 5.04, Above 200 units 5.10 (telescopic).
      groups: [{ maxUnits: null, slabs: [[100, 5.0], [200, 5.04], [null, 5.1]] }],
      fixed: { perKw: [[null, 90]] }, // §9.1.1(ii): Rs 90/kVA/month, kVA taken as kW
    },
  ],
  sources: [
    { title: "MSERC Order, Case No. 11 of 2025: Revised ARR & Distribution Tariff FY 2026-27 for MePDCL, 26.03.2026", url: "https://mserc.gov.in/orders/TariffOrders_2025_2026/Case_No_11_MSERC_MePDCL_ARR_Order_FY_2026_27_26_03_2026.pdf", local: "docs/source/ML/MSERC-MePDCL-tariff-order-FY2026-27.pdf", pages: "§9.1.1 (pp.103–104), §10.1.1 (p.116)" },
  ],
  gaps: [
    "Fixed charge is Rs 90 per kVA of load; engine applies it per kW of connected load (kVA = kW assumed), and kVA rounding is not stated.",
    "Electricity duty not in the order: not included.",
    "Kutir Jyoti/BPL metered (4.57/unit up to 30 units, excess at domestic slabs) and unmetered (Rs 210/month) not modelled.",
    "No free-power scheme found in the documents read.",
  ],
  notes: [
    "Fuel and power purchase price adjustment surcharge (FPPAS) is billed extra.",
    "ToD in this order applies to HT/EHT industrial only (§7.2).",
    "Slab limits are per month; billing assumed monthly.",
  ],
};
