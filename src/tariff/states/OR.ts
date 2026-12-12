import type { StateTariffFile } from "../../engine/generic";

// Odisha LT Domestic "Others" (non-Kutir Jyoti). One OERC common order for TPCODL, TPNODL, TPWODL, TPSODL. Sources in docs/source/OR/.
export const OR: StateTariffFile = {
  state: "OR",
  discom: "TPCODL (same tariff in TPNODL, TPWODL, TPSODL)",
  regulator: "OERC",
  billingMonths: 1,
  periods: [
    {
      effectiveFrom: "2026-04-01",
      effectiveTo: "2027-03-31", // ¶530: "effective from 01.04.2026 ... until further order"
      // ¶469 (p.217–218): ≤50 290p, 51–200 470p, 201–400 570p, >400 610p per kWh, applied slab by slab.
      groups: [{ maxUnits: null, slabs: [[50, 2.9], [200, 4.7], [400, 5.7], [null, 6.1]] }],
      // Table-124 (p.216): MMFC ₹20 for first kW or part, ₹20 for each additional kW or part.
      fixed: { perKw: [[null, 20]], kwRounding: "ceil", minKw: 1 },
    },
  ],
  sources: [
    {
      title: "OERC common order on ARR & Retail Supply Tariff FY 2026-27 for TPCODL/TPNODL/TPWODL/TPSODL (24.03.2026), as published by TPSODL",
      url: "https://www.tpsouthernodisha.com/Editor_UploadedDocuments/Content/Tariff_Order_2026-27.pdf",
      local: "docs/source/OR/OERC-RST-order-FY2026-27.pdf",
      pages: "¶459–469 (pp.215–218), Table-124; ¶516–517 rebates (pp.230–231); ¶530 effective date",
    },
    {
      title: "OERC Retail Supply Tariff Notification FY 2026-27 (letter dated 24.03.2026)",
      url: "https://orierc.org/CuteSoft_Client/writereaddata/upload/DISCOMs_Tariff_Notification_FY_2026-27.PDF",
      local: "docs/source/OR/OERC-tariff-notification-FY2026-27.pdf",
      pages: "tariff table p.3; notes (xiii), (xviii), (xxv)–(xxix)",
    },
  ],
  gaps: [
    "The order lists the slab rates ('Upto and including 50 units', 'From 51 to 200 units' ...) but does not say 'telescopic' in words; slab-by-slab (telescopic) billing assumed.",
    "Electricity duty (Odisha Electricity (Duty) Act, 1961) is charged over and above the tariff (notification ¶2) but no rate is in the documents: not included.",
    "MMFC is on Contract Demand; where the meter records demand, the recorded demand rounded to the nearest 0.5 kW is the Contract Demand (note xiii). Here connected load is used, part of a kW counted as a whole kW.",
    "Meter rent (single-phase static ₹40/month for 60 months, single-phase smart ₹60/month for 96 months; none for grant-scheme meters, note xviii) not included.",
    "Rebates not modelled: 10 paise/unit prompt payment, extra 10 paise/unit for rural metered consumers, 4% digital payment, 4% prepaid, ₹10 e-bill, March special rebate (¶516–517).",
    "ToD (−10% solar hours, ×1.1 peak) applies to smart/AMR meters with Contract Demand > 10 kW from 01.07.2026: not modelled.",
  ],
  notes: [
    "Kutir Jyoti (BPL) consumers pay a flat ₹70/month up to 30 units/month (¶468); not covered here.",
    "Monthly billing; slabs are per month (¶469).",
    "FPPCA, if any, is extra. The FY 2026-27 order kept the FY 2025-26 domestic tariff unchanged (¶463).",
  ],
};
