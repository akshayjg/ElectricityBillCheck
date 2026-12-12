import type { StateTariffFile } from "../../engine/generic";

// Tripura Domestic, rural and urban slabs (TSECL). Sources in docs/source/TR/.
export const TR: StateTariffFile = {
  state: "TR",
  discom: "TSECL",
  regulator: "TERC",
  billingMonths: 1,
  periods: [
    {
      effectiveFrom: "2026-05-01", // order preamble: effective 01.05.2026
      effectiveTo: "2027-03-31",
      // Annexure 2 (p.210): energy rate after Govt. subsidy; slabs telescopic (§7.6 example, p.189).
      groups: [{ maxUnits: null, slabs: [[50, 4.86], [150, 6.41], [300, 7.32], [null, 8.52]] }],
      fixed: { perKw: [[null, 70]], minKw: 1 }, // §7.6 B: Rs 70/kW/month; §7.5.51 minimum billing 1 kW
      customer: [[null, 10]], // meter rent, single phase ≤10 A (Other Charges, p.201)
    },
  ],
  sources: [
    { title: "TERC Tariff Order for TSECL FY 2026-27 (Petitions 02 & 03 of 2026)", url: "https://terc.tripura.gov.in/sites/default/files/documents/TERC%20Tariff%20Order%20for%20FY%202026-27.pdf", local: "docs/source/TR/TERC-tariff-order-FY2026-27.pdf", pages: "preamble; §7.5.40, §7.5.51, §7.6 B (pp.186–190); Other Charges (p.201); Annexure 2 (p.210)" },
    { title: "TERC Press Release, 10.08.2026", url: "https://terc.tripura.gov.in/sites/default/files/documents/TERC%20PRESS%20RELEASE%20dated%2010.08.2026.pdf", local: "docs/source/TR/TERC-press-release-2026-08-10.pdf" },
  ],
  gaps: [
    "Rates are after the Govt. subsidy in Annexure 2 (0.67 on slab 1, 0.52 on slab 2). Approved full rates: 5.53 / 6.93 / 7.32 / 8.52.",
    "Govt. of Tripura reportedly (news, Aug 2026) bears 100% of the FY 2026-27 increase from May 2026, refunding excess on later bills; not confirmed from an official document, not modelled.",
    "Fixed-charge load rounding: order rounds to the nearest kW (>0.5 up, <0.5 down, min 1 kW); engine uses the exact load (min 1 kW).",
    "Meter rent Rs 10 assumes a single-phase meter ≤10 A; three-phase meter is Rs 20, with CT Rs 40.",
    "Rural consumers using ≤50 units pay 3.94/unit (after subsidy) on all units; three-phase compulsory above 4 kW pays 8.37 on all units + Rs 125/kW; Kutir Jyoti separate. Not modelled.",
    "Prompt-payment rebate 3% of total bill if paid within 5 working days not applied.",
    "Electricity duty: order says tariff excludes tax/duty (§7.6 B f); rate not in a document read, not included.",
  ],
  notes: [
    "Fuel and Power Purchase Price Adjustment Surcharge (FPPPAS) is billed extra.",
    "ToD does not apply to domestic connections up to 10 kW (§7.5.23).",
    "Late payment surcharge 2% per month.",
  ],
};
