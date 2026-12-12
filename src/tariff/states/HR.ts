import type { DomesticTariff, StateTariffFile } from "../../engine/generic";

// Haryana Domestic Supply (UHBVN & DHBVN, common HERC tariff). Source in docs/source/HR/ (scanned; read as page images).
const CAT_I = { maxUnits: 100, slabs: [[50, 2.2], [100, 2.7]] as [number | null, number][] };
const CAT_II = { maxUnits: null, slabs: [[150, 2.95], [300, 5.25], [500, 6.45], [null, 7.1]] as [number | null, number][] };
// Category III (load >5 kW): 0–500 @6.50, 501–1000 @7.15, above 1000 @7.50 (circular p.18)
const CAT_III = { maxUnits: null, slabs: [[500, 6.5], [1000, 7.15], [null, 7.5]] as [number | null, number][] };

const rates: Omit<DomesticTariff, "effectiveFrom" | "effectiveTo"> = {
  // Sales Circular U-03/2026 p.18, item 1: Category I (≤2 kW) 0–50 @2.20, 51–100 @2.70 (no slab above 100);
  // Category II (≤5 kW) 0–150 @2.95, 151–300 @5.25, 301–500 @6.45, above 500 @7.10. Telescopic within each.
  groups: [
    { maxUnits: 100, slabs: [[50, 2.2], [100, 2.7]] },
    { maxUnits: null, slabs: [[150, 2.95], [300, 5.25], [500, 6.45], [null, 7.1]] },
  ],
  groupsByLoad: [
    [2, [CAT_I, CAT_II]], // load ≤2 kW: Category I while ≤100 units, else Category II
    [5, [CAT_II]], // load >2 kW up to 5 kW: Category II
    [null, [CAT_III]], // load >5 kW: Category III
  ],
  fixed: { perKw: [[300, 0], [null, 50]] }, // Category I/II: Nil up to 300 units/month, ₹50/kW of connected load above
  fixedByLoad: [
    [5, { perKw: [[300, 0], [null, 50]] }],
    [null, { perKw: [[null, 75]] }], // Category III: ₹75/kW
  ],
};

export const HR: StateTariffFile = {
  state: "HR",
  discom: "UHBVN / DHBVN",
  regulator: "HERC",
  billingMonths: 2,
  periods: [
    { effectiveFrom: "2025-04-01", effectiveTo: "2026-03-31", ...rates }, // circular's "Tariff for 2025-26 (w.e.f. 01.04.2025)" column
    { effectiveFrom: "2026-04-01", effectiveTo: "2027-03-31", ...rates }, // HERC order 25.03.2026: domestic unchanged
  ],
  sources: [
    {
      title: "UHBVN Sales Circular U-03/2026 (21.04.2026): Schedule of tariff for FY 2026-27, implementing HERC order dated 25.03.2026",
      url: "https://uhbvn.org.in/staticContent/documents/Tariff.pdf",
      local: "docs/source/HR/UHBVN-Tariff.pdf",
      pages: "pp.18 (domestic), 20–21 (notes 6, 18), 22 (MMC replaced by fixed charges)",
    },
  ],
  gaps: [
    "HERC's own order (herc.gov.in) could not be downloaded (site unreachable); figures are from UHBVN's circular that reproduces the HERC schedule.",
    "The 100-unit limit of Category I is inferred from it having no slab above 100.",
    "Fixed charge assumed on the full connected load (exact kW), only when the month's units exceed 300.",
    "Electricity duty, municipal tax and panchayat tax are excluded from the schedule (note 6) and their rates were not in the document read: not included.",
    "Billing cycle not stated in the circular; bimonthly assumed for domestic consumers (check a real bill).",
    "5% rebate on fixed and energy charges for prepaid smart meters (note 18) not modelled.",
  ],
  notes: [
    "FSA (fuel surcharge adjustment) is extra (note 6).",
    "Tariff rates are per month; for two-month bills the engine doubles slab limits.",
    "Green energy option adds ₹0.88/unit (note 15).",
  ],
};
