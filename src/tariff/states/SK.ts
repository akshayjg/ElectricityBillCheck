import type { StateTariffFile } from "../../engine/generic";

// Sikkim Domestic Supply (DS), Power Department, Government of Sikkim. Sources in docs/source/SK/.
export const SK: StateTariffFile = {
  state: "SK",
  discom: "Power Department, Government of Sikkim",
  regulator: "SSERC",
  billingMonths: 1,
  periods: [
    {
      // FY 2025-26 order: in force from 01.04.2025 "till revised"; replaced by the FY 2026-27 order on 01.07.2026.
      effectiveFrom: "2025-04-01",
      effectiveTo: "2026-06-30",
      groups: [{ maxUnits: null, slabs: [[50, 1.6], [100, 2.6], [200, 3.6], [400, 4.1], [null, 4.6]] }], // Appendix I(a)
      minimum: { single: 50, three: 200 }, // monthly minimum charge
    },
    {
      // FY 2026-27 order, Table 9.2 and Appendix I(b); in force from 1st July 2026.
      effectiveFrom: "2026-07-01",
      effectiveTo: "2027-03-31",
      groups: [{ maxUnits: null, slabs: [[50, 2.4], [100, 3.4], [200, 4.4], [400, 4.9], [null, 5.4]] }],
      minimum: { single: 100, three: 200 }, // monthly minimum charge
    },
  ],
  sources: [
    {
      title: "SSERC Tariff Order FY 2025-26 for Power Department, Govt of Sikkim (Case P-01/PDS/2024-25, 27.03.2025)",
      url: "https://www.sserc.org/pdf/orders/tariff-order-2025-26-final-corrected-1744092574.pdf",
      local: "docs/source/SK/SSERC-tariff-order-FY2025-26.pdf",
      pages: "tariff table ch.9; Appendix I Domestic Supply (p.131)",
    },
    {
      title: "SSERC Tariff Order FY 2026-27 for Power Department, Govt of Sikkim (Case P-01/PDS/2026, 30.06.2026)",
      url: "https://www.sserc.org/pdf/orders/tarifforder2026_2027.pdf",
      local: "docs/source/SK/SSERC-tariff-order-FY2026-27.pdf",
      pages: "Table 9.2 (p.108); effective date (ch.9 end); Appendix I Domestic Supply (p.119); Directive 2 (p.97)",
    },
  ],
  gaps: [
    "The orders list slab rates without saying telescopic; modelled as telescopic (each slab's rate on the units within it).",
    "Electricity duty is not in either order: not included.",
    "Free power: the FY 2026-27 order (Directive 2) says the State Government gives free electricity up to 100 units in rural areas; how it is applied and to whom is not stated, so it is not modelled.",
    "FY 2025-26 had a 5% rebate on energy charges for payment within 10 days; the FY 2026-27 domestic schedule lists no rebate. Not modelled.",
    "Annual surcharge on unpaid principal every March end (10% in FY 2025-26, 5% in FY 2026-27) not modelled.",
  ],
  notes: [
    "One distribution utility for the whole state; domestic rates are the same in rural and urban areas.",
    "No fixed or demand charge for domestic consumers, only the monthly minimum charge.",
    "Rural homestays moved to the domestic category from FY 2026-27; army pensioners, the blind and places of worship pay domestic rates.",
    "Bills are monthly. Fuel and power-purchase cost adjustment, if levied, is extra.",
  ],
};
