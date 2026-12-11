import type { StateTariffFile } from "../../engine/generic";

// Ladakh, LPDD Schedule 1 Domestic Supply, metered (subsidized tariff). Sources in docs/source/LA/.
export const LA: StateTariffFile = {
  state: "LA",
  discom: "LPDD (Ladakh Power Development Department)",
  regulator: "JERC (J&K and Ladakh)",
  billingMonths: 1,
  periods: [
    {
      // Order No. 05 of 2026 dated 18.08.2026, para 25: in effect from 01.09.2026, in force up to 31.03.2027.
      effectiveFrom: "2026-09-01",
      effectiveTo: "2027-03-31",
      // Chapter 11 Schedule 1, Table 11-1 (p. 192): ≤200 @ 2.35, 201–400 @ 4.10, >400 @ 4.50. Telescopic per §11.4
      // (society example) and the order's own 600-unit illustration (p. 193).
      groups: [{ maxUnits: null, slabs: [[200, 2.35], [400, 4.1], [null, 4.5]] }],
      fixed: { perKw: [[null, 13]], kwRounding: "ceilHalf" }, // Table 11-1: ₹13/kW/month on contracted load (rounded up to next 0.5 kW)
    },
  ],
  sources: [
    {
      title: "JERC (J&K and Ladakh) Tariff Order for LPDD: True-up FY 2024-25, APR FY 2025-26, Business Plan and ARR & Tariff FY 2026-27 (18.08.2026)",
      url: "https://jercjkl.jk.gov.in/pdf/LPDD%20%20Tariff%20Order%20for%20FY%202026-27%20R1.pdf",
      local: "docs/source/LA/JERC-LPDD-tariff-order-FY2026-27.pdf",
      pages: "paras 22 & 25; Chapter 11 Schedule 1 Table 11-1, §11.2–11.4 (pp. 192–194); §12.13, §12.15, §12.23 (Chapter 12)",
    },
  ],
  gaps: [
    "Electricity duty and other levies are extra (§12.15, illustration note) but no rate is given in the order: not included.",
    "Billing period is not stated in the order; monthly assumed (all charges are stated per month).",
    "The revised tariff applies from 01.09.2026; earlier FY 2025-26 tariff not modelled.",
  ],
  notes: [
    "Tariff is the 'subsidized tariff' LPDD must bill (para 22); the full-cost tariff (Table 8-6) is higher, the gap met by UT of Ladakh grant-in-aid.",
    "BPL (certified, up to 30 units/month): ₹1.50/kWh + ₹5/kW; units above 30 at the metered domestic slabs (§11.2). Not modelled.",
    "Unmetered domestic: ₹377 per 1/4 kW up to 2 kW; ₹3,016 + ₹863 per extra 1/4 kW above 2 kW. Not modelled.",
    "ToD applies only to loads above 10 kW (§12.23): +10% peak (06–08, 18–22), −20% solar hours (09–17).",
    "Registered hotels, guest houses, resorts and homestays are billed at par with industry from 01.09.2026, not under this schedule.",
    "Prepaid smart-meter consumers get a 2% rebate on the energy rate (§12.13). Fuel and power purchase adjustment, if levied, is extra.",
  ],
};
