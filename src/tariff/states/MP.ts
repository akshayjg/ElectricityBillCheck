import type { StateTariffFile, Step } from "../../engine/generic";

// Madhya Pradesh LV-1 domestic, LV 1.2(i) metered, urban. One order covers all three DISCOMs. Sources in docs/source/MP/.
// Fixed charge (order p.200–201): ≤50 units ₹81, 51–150 ₹134 per connection; above 150 units ₹30 per 0.1 kW, where
// every 15 units/month or part counts as 0.1 kW (155 units → 1.1 kW; 350 → 2.4 kW). So above 150: ₹30 × ⌈units/15⌉.
// shortcut: the 15-unit steps stop at 30,000 units/month; extend the table if anyone bills more than that.
const perConnection: Step<number> = [
  [50, 81],
  [150, 134],
  ...Array.from({ length: 1990 }, (_, i): [number | null, number] => [i === 1989 ? null : 15 * (i + 11), 30 * (i + 11)]),
];

export const MP: StateTariffFile = {
  state: "MP",
  discom: "MPPKVVCL (East) / MPMKVVCL (Central) / MPPaKVVCL (West)",
  regulator: "MPERC",
  billingMonths: 1,
  periods: [
    {
      effectiveFrom: "2026-04-01",
      effectiveTo: "2027-03-31",
      // LV 1.2(i) p.200: "Energy Charge with telescopic benefit", urban/rural same, paise/unit 471 / 567 / 705 / 724.
      groups: [{ maxUnits: null, slabs: [[50, 4.71], [150, 5.67], [300, 7.05], [null, 7.24]] }],
      fixed: { perConnection },
      roundTotal: true, // LT general terms 3
    },
  ],
  sources: [
    {
      title: "MPERC ARR & Retail Supply Tariff Order FY 2026-27 (Petition 140/2025, 26.03.2026)",
      url: "https://mperc.in/uploads/petition_order_document/MPERC_Pno_140_2025_State_DISCOMs_ARR_RST__ORDER_FY_2026_27_FINAL_ORDER.pdf",
      local: "docs/source/MP/MPERC-RST-order-FY2026-27.pdf",
      pages: "§1.32 (p.17); Tariff Schedule LV-1 (p.200–202); LT general terms, ToD (p.219–220)",
    },
  ],
  gaps: [
    "Order §1.32: tariff takes effect 7 days after the DISCOMs' newspaper notice; that date is not in the order. FY start 2026-04-01 used, so very early-April 2026 bills may really be on the FY 2025-26 tariff (not modelled).",
    "Readings over periods other than a month are prorated slab by slab (LV-1 note 2, p.201); the engine applies whole-month slabs.",
    "ToD (p.219–220): smart-meter homes ≤10 kW get 20% off energy used 9 AM–5 PM; homes >10 kW also pay +10% at peak. Not modelled (needs hourly data).",
    "Prepaid consumers get 25 paise/unit off energy charges (LV-1 term b); not modelled.",
    "Electricity duty (MP Upkar Adhiniyam) is not in the order: not included.",
    "State government subsidy for small domestic users (reported as a 100-unit scheme) not confirmed from an official document read: no scheme modelled.",
  ],
  notes: [
    "Urban LV 1.2 tariff. Rural fixed charges are lower (₹67 / ₹111 per connection, ₹28 per 0.1 kW); energy rates are the same.",
    "LV 1.1 (load ≤0.1 kW and ≤30 units/month): 372 paise/unit, no fixed charge. Unmetered rural: 75 units at 574 paise + ₹122.",
    "No minimum charge for LV-1 (term a). FPPAS (fuel and power purchase adjustment) is billed monthly on top (order §1.28).",
    "Bills are monthly.",
  ],
};
