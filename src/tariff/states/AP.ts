import type { StateTariffFile } from "../../engine/generic";

// Andhra Pradesh LT Category-I(A) Domestic (APSPDCL, APCPDCL, APEPDCL: one uniform tariff). Sources in docs/source/AP/.
export const AP: StateTariffFile = {
  state: "AP",
  discom: "APSPDCL / APCPDCL / APEPDCL",
  regulator: "APERC",
  billingMonths: 1,
  periods: [
    {
      effectiveFrom: "2026-04-01",
      effectiveTo: "2027-03-31",
      // Ch. XI §1.1 (p.176): "slab-wise rates ... under the telescopic method" on the billing month's units.
      groups: [{ maxUnits: null, slabs: [[30, 1.9], [75, 3.0], [125, 4.5], [225, 6.0], [400, 8.75], [null, 9.75]] }],
      fixed: { perKw: [[null, 10]], kwRounding: "ceil" }, // Ch. XI §1.1: "Rs. 10 per kW and Part thereof"
      customer: [[30, 25], [75, 30], [125, 45], [225, 50], [400, 55], [null, 55]], // Ch. XI §3.9 (p.196) customer charges
    },
  ],
  sources: [
    {
      title: "APERC Order on Tariff for Retail Sale of Electricity during FY 2026-27 (25.03.2026; reissued 21.04.2026 after correcting typing errors)",
      url: "https://aperc.gov.in/upload/RSTO_FY2026-27.pdf",
      local: "docs/source/AP/APERC-RSTO-FY2026-27.pdf",
      pages: "Ch. XI Table 11 (p.172); Terms & Conditions §1.1 Category-I(A) (p.176); §3.9 Customer Charges (p.196)",
    },
  ],
  gaps: [
    "Electricity duty (AP Electricity Duty Act, 1939) is extra per the order's general conditions (p.175) but its rate is not in the order: not included.",
    "SC/ST households get free power up to 200 units/month (G.O. 91 & 94 of 2019), BPL Nayee Brahmin/MBC/Rajaka/handloom weavers get other concessions (order p.134); the order lists these G.O.s but not how the bill is computed, so no scheme is modelled.",
    "Load above 75 kW pays ₹75/kW on the excess load instead of ₹10: not modelled (not a normal home).",
    "ToD for LT consumers above 10 kW was proposed in phases with smart meters; no domestic ToD rate is in the order: not modelled.",
  ],
  notes: [
    "Same tariff in all three DISCOMs (and RESCO areas taken over by them). FY 2026-27 order kept FY 2025-26 domestic rates unchanged.",
    "Monthly billing: the billing month's units select the slabs (Ch. XI §1.1).",
    "FPPCA and true-up charges are extra (general conditions, p.175).",
    "Category-I(B) Townships/Colonies/Gated Communities/Villas is a separate kVAh tariff (₹7.00/kVAh) and is not covered here.",
  ],
};
