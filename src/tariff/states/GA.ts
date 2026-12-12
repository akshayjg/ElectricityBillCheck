import type { DomesticTariff, StateTariffFile } from "../../engine/generic";

// Goa LTDS-II (demand-based domestic), Electricity Department of Goa. Sources in docs/source/GA/.
const common: Pick<DomesticTariff, "fixed" | "duty"> = {
  fixed: { perKw: [[null, 25]], kwRounding: "ceil" }, // Table 187: ₹25 per kW or part thereof per month
  duty: { kind: "perUnit", value: 0.2 }, // Goa ED notification 120/02/CEE/TECH/COM: LTDS-II 20 paise/unit from 1 Oct 2025
};

export const GA: StateTariffFile = {
  state: "GA",
  discom: "Electricity Department, Government of Goa",
  regulator: "JERC (Goa & UTs)",
  billingMonths: 1,
  periods: [
    {
      // MYT order §10.1 Table 187, FY 2025-26 column; order in force from 1 Oct 2025 (ordering ¶7).
      effectiveFrom: "2025-10-01",
      effectiveTo: "2026-03-31",
      groups: [{ maxUnits: null, slabs: [[100, 1.95], [200, 2.9], [300, 3.9], [400, 5.15], [null, 6.2]] }],
      ...common,
    },
    {
      // Same Table 187, FY 2026-27 column (true-up order 06.05.2026 §2.2.23: FY 2026-27 tariff already determined).
      effectiveFrom: "2026-04-01",
      effectiveTo: "2027-03-31",
      groups: [{ maxUnits: null, slabs: [[100, 2.1], [200, 3.1], [300, 4.15], [400, 5.45], [null, 6.6]] }],
      ...common,
    },
  ],
  sources: [
    {
      title: "JERC Order: True-up FY 2023-24, APR FY 2024-25, ARR for 4th MYT Control Period FY 2025-26 to FY 2029-30 and Retail Tariff, Electricity Department of Goa (30.09.2025)",
      url: "https://jercuts.gov.in/wp-content/uploads/2025/09/ED-Goa_TARIFF_ORDER_True-up-for-the-FY-2023-24-APR-for-FY-2024-25-and-ARR-and-Determination-of-Retail-Tariff-for-FY-2025-25-to-FY-2029-30.-D-O-O-30_09_2025.pdf",
      local: "docs/source/GA/JERC-EDGoa-MYT-tariff-order-30Sep2025.pdf",
      pages: "Ordering ¶7 (PDF p. 15); §6.4; §10.1 Table 187 (p. 228); §10.2 DS 1.2 and LT terms 1, 2, 4 (pp. 231–239)",
    },
    {
      title: "JERC Order: True-up of FY 2024-25 for ED Goa (06.05.2026)",
      url: "https://jercuts.gov.in/wp-content/uploads/2026/05/True-up-of-FY-2024-25-for-ED-Goa-Order-Dated-6-May-2026.pdf",
      local: "docs/source/GA/JERC-EDGoa-trueup-FY2024-25-6May2026.pdf",
      pages: "§2.2.23, PDF p. 34 (FY 2026-27 tariff already determined)",
    },
    {
      title: "Government of Goa, Dept of Power, Notification 120/02/CEE/TECH/COM — electricity duty (Official Gazette Series I No. 36, 04.12.2025)",
      url: "https://www.goaelectricity.gov.in/wp-content/uploads/2026/01/Sr.-I-No.-36.cdr_.pdf",
      local: "docs/source/GA/Goa-electricity-duty-notification-Dec2025.pdf",
      pages: "Gazette pp. 1953–1954 (scanned/outlined; read from rendered page images)",
    },
  ],
  gaps: [
    "Duty is rounded on the bill (50 paise and above → ₹1, below 50 paise → nil, per the notification); the engine does not round.",
    "Fixed charge is per kW of sanctioned/contracted load; LT terms ¶1 also say billing demand is the higher of recorded maximum demand and 85% of contract demand — the engine uses the connected load given, rounded up to whole kW.",
    "Fixed charge is pro-rated if supply averages under 23 h/day in the month (LT terms ¶1): not modelled.",
    "Billing cycle not fixed by the order (it allows monthly or bi-monthly, doubling slabs and fixed charges for bi-monthly); monthly assumed.",
  ],
  notes: [
    "FPPCAS (fuel and power purchase cost adjustment) is extra (LT terms ¶2); ED Goa publishes it monthly.",
    "LTDS-I (BPL, load ≤ 250 W, ≤ 100 units/month): ₹20/connection/month and ₹1.50/unit in FY 2026-27; duty nil.",
    "LTDS-III (domestic premises partly used for small shops, clinics, homestays): higher rates 3.15/4.15/5.20/6.40/6.70 and ₹30/kW in FY 2026-27.",
    "No government subsidy or free-power scheme: the order records that the Government of Goa proposed none (§6.4).",
    "Table 187 also gives FY 2027-28 to FY 2029-30 rates; add later periods from it if wanted.",
  ],
};
