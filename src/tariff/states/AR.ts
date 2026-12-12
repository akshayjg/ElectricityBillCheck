import type { StateTariffFile } from "../../engine/generic";

// Arunachal Pradesh Category-1 Non-Commercial (Domestic), LT. Sources in docs/source/AR/.
export const AR: StateTariffFile = {
  state: "AR",
  discom: "Department of Power, Arunachal Pradesh (APDOP)",
  regulator: "APSERC",
  billingMonths: 1, // Schedule III item 9: billing cycle monthly
  periods: [
    {
      effectiveFrom: "2026-04-01", // order para 7
      effectiveTo: "2027-03-31",
      // Schedule I Category-1 (p.156): Rs 4.40/kWh, 1-phase 230 V and 3-phase 400 V; single-part, no slabs.
      groups: [{ maxUnits: null, slabs: [[null, 4.4]] }],
      customer: [[null, 20]], // Schedule II item 1(b) (p.160): post-paid single-phase meter rent Rs 20/month
    },
  ],
  sources: [
    { title: "APSERC Order on Petition TP-10 of 2025 (True-up FY25, APR FY26, ARR & Tariff FY 2026-27, APDOP), 31.03.2026", url: "http://apserc.nic.in/pdf/Orders/2026/Order%20on%20Petition%20TP%2010%20of%202025,APDOP.pdf", local: "docs/source/AR/APSERC-APDOP-tariff-order-FY2026-27.pdf", pages: "para 7 (p.iv); §8.3 Table 82 (p.147); Schedule I (p.156); Schedule II (p.160); Schedule III (pp.164–165) — scanned, read from page images" },
    { title: "APDOP tariff page: Retail Supply Tariff FY 2026-27", url: "http://arunachalpower.com/meaViewTariff.php?ty=2026-2027" },
  ],
  gaps: [
    "Meter rent: Rs 20 is for a post-paid single-phase meter supplied by APDOP; prepaid meters and consumer-owned meters pay none, three-phase Rs 50 (Rs 100 with CT).",
    "Rebate of 3% on bill paid by due date (post-paid) / 5% on prepaid recharge not applied (Schedule III item 3).",
    "Electricity duty not in the order: not included.",
    "KJP & BPL connections pay Rs 3.00/kWh; not modelled.",
    "ToD (solar 08–16 at 80%, peak 17–21 at 120%) applies only above 10 kW max demand with smart meters (§6.5); not modelled.",
    "No free-power scheme found in the documents read.",
  ],
  notes: [
    "Order text is a scanned image; the official PDF has no text layer.",
    "No fixed charge and no minimum charge for domestic (Schedule III item 10).",
    "Late payment surcharge 2% per 30 days.",
  ],
};
