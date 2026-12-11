import type { StateTariffFile } from "../../engine/generic";

// Jammu & Kashmir, JPDCL & KPDCL Schedule 1 Domestic Supply, metered (subsidized tariff). Sources in docs/source/JK/.
export const JK: StateTariffFile = {
  state: "JK",
  discom: "JPDCL / KPDCL",
  regulator: "JERC (J&K and Ladakh)",
  billingMonths: 1,
  periods: [
    {
      // Order dated 20.08.2026, para 32 (p. x): applicable for consumption from 01.09.2026, valid up to 31.03.2027.
      effectiveFrom: "2026-09-01",
      effectiveTo: "2027-03-31",
      // Chapter 10 Schedule 1, Table 10-1 (pp. 280–281): ≤200 @ 2.45, 201–400 @ 4.20, >400 @ 4.60. Telescopic per
      // §10.4 (society example: "first 2000 (200 x 10) units ... next 2000 ... remaining units").
      groups: [{ maxUnits: null, slabs: [[200, 2.45], [400, 4.2], [null, 4.6]] }],
      fixed: { perKw: [[null, 10]], kwRounding: "ceilHalf" }, // Table 10-1: ₹10/kW/month on contracted load (rounded up to next 0.5 kW)
    },
  ],
  sources: [
    {
      title: "JERC (J&K and Ladakh) Order: APR FY 2025-26, ARR & Retail Supply Tariff FY 2026-27 for JPDCL and KPDCL (Petitions 14 & 16 of 2025, 20.08.2026)",
      url: "https://jpdcl.jk.gov.in/downloads/tariff/JPDCL_KPDCL_Tariff_Order_2026_27.pdf",
      local: "docs/source/JK/JERC-JPDCL-KPDCL-tariff-order-FY2026-27.pdf",
      pages: "paras 26 & 32 (pp. vii–x); Chapter 10 Schedule 1 Table 10-1, §10.2–10.4 (pp. 280–282); §11.5, §11.13, §11.15 (Chapter 11)",
    },
  ],
  gaps: [
    "Electricity duty and other Government levies are charged extra (§11.15) but no rate is given in the order: not included.",
    "The order's own illustration under Table 10-1 (500 units, 3 kW → ₹2,035) bills only 100 units at ₹2.45 in the first slab; the slab table and the §10.4 example give 200 units at ₹2.45, i.e. ₹1,790 energy + ₹30 = ₹1,820. The slab table is modelled.",
    "Billing period is not stated in the order; monthly assumed (all charges are stated per month).",
    "Free power for Antyodaya (AAY) households has been reported in J&K; not confirmed from an official document: not modelled.",
    "The revised tariff applies to consumption from 01.09.2026; bills spanning 31.08/01.09 may be split by the discom. Earlier FY 2025-26 tariff not modelled.",
  ],
  notes: [
    "Tariff is the 'subsidized tariff' the discoms must bill (para 26); the full-cost tariff in Chapter 7 is higher, the gap being met by UT Government grant-in-aid.",
    "BPL (certified, up to 30 units/month): ₹1.40/kWh + ₹5/kW; units above 30 at the metered domestic slabs (§10.2). Not modelled.",
    "Unmetered domestic: ₹284 per 1/4 kW up to 2 kW; ₹2,272 + ₹568 per extra 1/4 kW above 2 kW. Not modelled.",
    "ToD applies only to consumers with sanctioned load above 10 kW (§11.24): homes pay +10% in peak hours (06–09, 17–22) and get −20% in solar hours (09–17).",
    "Prepaid smart-meter consumers get a 2% rebate (§11.13). Fuel and Power Purchase Adjustment Surcharge (FPPAS) is extra (para 29).",
  ],
};
