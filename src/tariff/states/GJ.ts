import type { StateTariffFile } from "../../engine/generic";

// Gujarat Rate: RGP (urban residential) of the four state DISCOMs. Source in docs/source/GJ/.
export const GJ: StateTariffFile = {
  state: "GJ",
  discom: "DGVCL / MGVCL / PGVCL / UGVCL",
  regulator: "GERC",
  billingMonths: 2,
  periods: [
    {
      // Tariff Schedule (effective 1 April 2026), Part I §1, order pp. 154–157.
      effectiveFrom: "2026-04-01",
      effectiveTo: "2027-03-31",
      groups: [{ maxUnits: null, slabs: [[50, 3.05], [100, 3.5], [250, 4.15], [null, 5.2]] }], // §1.2 post-paid, telescopic
      fixed: { perConnection: [[null, 15]] }, // §1.1 load up to 2 kW (see gaps)
    },
  ],
  sources: [
    {
      title: "GERC Tariff Order, DGVCL, Petition 2581/2025: Truing up FY 2024-25 and Revised ARR & Tariff for FY 2026-27 (25.03.2026)",
      url: "https://gercin.org/viewdocument/T3JkZXJzX2ZpbGVzXzU2NTdfMjctMDctMjAyNl80ODU3MDk0",
      local: "docs/source/GJ/DGVCL-TO-FY2026-27.pdf",
      pages: "Annexure Tariff Schedule, General ¶1–4, ¶12; Part I §1 RGP (order pp. 154–157)",
    },
  ],
  gaps: [
    "Fixed charge depends on connected load (§1.1): ₹15 up to 2 kW, ₹25 above 2–4 kW, ₹45 above 4–6 kW, ₹70 above 6 kW per month. The engine only steps fixed charges by units, so ₹15 is used for every load (₹10–₹55 per month low for loads above 2 kW).",
    "Electricity duty is extra (schedule General ¶2) but its rate is not in the order: not included.",
    "Billing period is set by the licensee (General ¶4); two-month billing for RGP is assumed, not confirmed from an official document.",
    "Smart-meter ToU discount of 60 paise/unit for 11:00–17:00 (§1.4) not modelled.",
    "Smart pre-paid consumers pay lower energy rates (296/340/403/504 paise) — not modelled; post-paid rates used.",
  ],
  notes: [
    "The same tariff schedule applies to DGVCL, MGVCL, PGVCL and UGVCL (General ¶1). Torrent Power (Ahmedabad, Surat, Dahej, Dholera) has its own orders and differs.",
    "RGP (Rural) — Gram Panchayat areas — has lower energy rates: 265/310/375/490 paise (§2.2); same fixed charges.",
    "BPL households: ₹5/month fixed and 150 paise for the first 50 units, rest at RGP rates (§1.1, §1.3).",
    "Minimum bill = the fixed charge (§1.5). FPPAS (fuel and power purchase adjustment) is extra (General ¶12).",
  ],
};
