import type { StateTariffFile } from "../../engine/generic";

// Himachal Pradesh, HPSEBL Domestic Supply (DS), "Other Consumers". Sources in docs/source/HP/.
export const HP: StateTariffFile = {
  state: "HP",
  discom: "HPSEBL",
  regulator: "HPERC",
  billingMonths: 1, // HPSEBL submission quoted in the order: "entire consumer base ... monthly Meter Reading cycle"
  periods: [
    {
      // Order dated 25.03.2026: in force w.e.f. 1 April 2026 up to 31 March 2027 (order p. 2-A/2-B).
      effectiveFrom: "2026-04-01",
      effectiveTo: "2027-03-31",
      // Part-II Schedule DS §3(a): 0–125 @ 5.44, 126 and above @ 5.89. Telescopic per the society example quoted
      // in §3.52.5 ("first 1250 (125*10) units ... next 1750 ... balance") and Table 274 (126–300 and 301+ both 5.89).
      groups: [{ maxUnits: null, slabs: [[125, 5.44], [null, 5.89]] }],
      fixed: { perConnection: [[null, 85]] }, // Schedule DS §3(a) Fixed Charges: Other Consumers ₹85/month
    },
  ],
  sources: [
    {
      title: "HPERC Tariff Order FY 2026-27 for HPSEBL (Petition 239/2025, 25.03.2026)",
      url: "https://hperc.org/wp-content/uploads/2026/03/fto2627.pdf",
      local: "docs/source/HP/HPERC-tariff-order-FY2026-27.pdf",
      pages: "pp. 2-A/2-B (effective dates); §11.13.3 Table 274 (p. 418); §11.16 (p. 427); Part-II Schedule DS (pp. 495–497)",
    },
  ],
  gaps: [
    "Lifeline/BPL consumers (0–60 units/month @ ₹4.71, fixed ₹55) and consumers in tribal & difficult areas (fixed ₹55 instead of ₹85) are not modelled; this file is the 'Other Consumers' tariff.",
    "Electricity duty is not stated in the order: not included.",
    "GoHP subsidy: HPSEBL's reply in the order (§3.58.3) says the State subsidises domestic use up to 300 units/month and bills up to 125 units are fully borne by the Govt, but the Commission (§11.16.1) set tariffs without subsidy for want of a GoHP communication. Free-power/subsidy scheme not confirmed from a GoHP document: not modelled.",
    "Billing period: the order quotes HPSEBL saying all consumers are on a monthly meter-reading cycle; some areas may still be billed for two months.",
  ],
  notes: [
    "Domestic consumers without NOC/approval from TCP/municipal authorities pay the highest slab (5.89) on all units and get no GoHP subsidy (Schedule DS note 4).",
    "Heritage hotels, B&Bs, Silver home stays pay 5% more on energy above 125 units; MES pay +5% unless domestic load is segregated (Schedule DS notes 2–3).",
    "Prepaid consumers get 1.5% rebate on energy charge (Part-I General Conditions, rebate O).",
    "Fuel and power purchase adjustment surcharge (FPPAS) is extra when levied.",
  ],
};
