import type { StateTariffFile } from "../../engine/generic";

// Chhattisgarh LV-1 Domestic (CSPDCL, the only state DISCOM). Sources in docs/source/CT/.
// Schedule notes (both years): energy charges telescopic; fixed charge telescopic by sanctioned load
// (₹20/kW up to 5 kW, then a higher rate); sanctioned load in fraction rounded up to the next whole kW.
export const CT: StateTariffFile = {
  state: "CT",
  discom: "CSPDCL",
  regulator: "CSERC",
  billingMonths: 1,
  periods: [
    {
      // FY 2025-26 schedule §1.1.1 (pp.1–2): applicable from 01.07.2025 until the next order (in force till 30.06.2026).
      effectiveFrom: "2025-07-01",
      effectiveTo: "2026-06-30",
      groups: [{ maxUnits: null, slabs: [[100, 4.1], [200, 4.2], [400, 5.6], [600, 6.6], [null, 8.3]] }],
      fixed: { perKwTiered: [[5, 20], [10, 30], [null, 40]], kwRounding: "ceil" }, // telescopic by load (schedule note iii); §1.1.12(2) rounding
    },
    {
      // FY 2026-27 order ¶19 and schedule §1.1.1 (pp.1–2): from 01.07.2026 to 31.03.2027 (or the next order).
      effectiveFrom: "2026-07-01",
      effectiveTo: "2027-03-31",
      groups: [{ maxUnits: null, slabs: [[100, 4.4], [200, 4.5], [400, 6.0], [600, 7.0], [null, 8.8]] }],
      fixed: { perKwTiered: [[5, 20], [10, 30], [null, 50]], kwRounding: "ceil" }, // telescopic by load (schedule note iii); §1.1.10(2) rounding
    },
  ],
  sources: [
    {
      title: "CSERC Tariff Order FY 2026-27 for CSPDCL, P. No. 103/2025(T) (passed 15.06.2026)",
      url: "https://cspdcl.co.in/CSEB/Files/tariff_order_fy2627.pdf",
      local: "docs/source/CT/CSERC-tariff-order-FY2026-27.pdf",
      pages: "¶17(h), ¶19",
    },
    {
      title: "CSERC Tariff Schedule FY 2026-27 (from 01.07.2026)",
      url: "https://cspdcl.co.in/CSEB/Files/tariff_schedule_fy2627.pdf",
      local: "docs/source/CT/CSERC-tariff-schedule-FY2026-27.pdf",
      pages: "§1.1.1 LV-1 (pp.1–2); §1.1.9 ToD (p.8); §1.1.10 terms 2, 4, 7, 9, 10, 11 (pp.9–14)",
    },
    {
      title: "CSERC Tariff Order FY 2025-26 for CSPDCL (passed 11.07.2025)",
      url: "https://cspdcl.co.in/CSEB/Files/tariff_25-26_ord.pdf",
      local: "docs/source/CT/CSERC-tariff-order-FY2025-26.pdf",
      pages: "¶30",
    },
    {
      title: "CSERC Tariff Schedule FY 2025-26 (from 01.07.2025)",
      url: "https://cspdcl.co.in/CSEB/Files/tariff_25-26_shd.pdf",
      local: "docs/source/CT/CSERC-tariff-schedule-FY2025-26.pdf",
      pages: "§1.1.1 LV-1 (pp.1–2); §1.1.12 term 2",
    },
  ],
  gaps: [
    "Electricity duty is extra ('Tax or Duty', §1.1.10(9)) but no rate is in the documents: not included.",
    "State Government subsidy for domestic consumers (schedule LV-1 note iv; 'Bijli Bill Half' scheme reported) not confirmed from an official document that gives its terms: no scheme modelled.",
    "Bill is rounded to the nearest ₹10 with the difference carried to the next bill (§1.1.10(7)): not applied (roundTotal rounds to ₹1 only).",
    "1% rebate on energy charge for prepaid smart meters (§1.1.10(4)) and ₹0.20/kWh solar-hours ToD discount for sanctioned load above 10 kW (§1.1.9) not modelled.",
  ],
  notes: [
    "Monthly billing; slabs are per month (LV-1 note i).",
    "No meter hire for domestic light and fan consumers (§1.1.10(10)).",
    "FPPAS is extra, levied as a percentage of energy charges (§1.1.10(11)).",
    "Bills dated April–June 2026 use the FY 2025-26 tariff, which stayed in force until the FY 2026-27 schedule took effect on 01.07.2026.",
  ],
};
