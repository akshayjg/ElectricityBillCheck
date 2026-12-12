import type { StateTariffFile } from "../../engine/generic";

// Delhi Domestic 1.1 individual connections — common DERC tariff for BRPL, BYPL and TPDDL. Sources in docs/source/DL/.
export const DL: StateTariffFile = {
  state: "DL",
  discom: "BRPL / BYPL / TPDDL",
  regulator: "DERC",
  billingMonths: 1, // schedule note 17 (p.352) speaks of "monthly electricity bills"
  periods: [
    {
      // FY 2021-22 Tariff Schedule (order dated 30.09.2021). DERC has issued no tariff order since; the preface to the
      // FY 2022-23 true-up orders (31.12.2025) says current tariffs stay until the ensuing tariff orders. effectiveTo is
      // that last confirmation date, so later bills are marked provisional.
      effectiveFrom: "2021-10-01",
      effectiveTo: "2025-12-31",
      // Tariff Schedule 1.1 (p.348): 0–200 @3.00, 201–400 @4.50, 401–800 @6.50, 801–1200 @7.00, >1200 @8.00
      groups: [{ maxUnits: null, slabs: [[200, 3], [400, 4.5], [800, 6.5], [1200, 7], [null, 8]] }],
      // 1.1 A–E: ₹/kW/month by sanctioned load (note 1: levied on sanctioned load)
      fixed: { perKwByLoad: [[2, 20], [5, 50], [15, 100], [25, 200], [null, 250]] },
      // note 7 (p.350): 8% accumulated-deficit + 7% pension-trust surcharges on basic fixed + energy charges
      surcharge: { pctEnergyFixed: 15 },
    },
  ],
  sources: [
    {
      title: "DERC Tariff Order FY 2021-22, BSES Rajdhani Power Ltd (Tariff Schedule common to BRPL/BYPL/TPDDL)",
      url: "https://www.derc.gov.in/sites/default/files/BRPL%20%20FY%202021-22.pdf",
      local: "docs/source/DL/BRPL-TO-FY2021-22.pdf",
      pages: "Tariff Schedule pp.348–352; §2.438 p.101 (no hike)",
    },
    {
      title: "DERC Preface to the True-up Orders for FY 2022-23 (31.12.2025)",
      url: "https://www.derc.gov.in/sites/default/files/Preface%20to%20the%20True-up%20Order%20of%20FY%202022-23_0.pdf",
      local: "docs/source/DL/DERC-preface-trueup-FY2022-23.pdf",
    },
  ],
  gaps: [
    "No DERC tariff order after FY 2021-22: tariffs confirmed unchanged only up to 31.12.2025 (true-up preface); later dates are provisional.",
    "GNCTD free-power subsidy (0–200 units free; 201–400 units 50% up to ₹800/month, opt-in) is reported but was not confirmed from an official document read: not included.",
    "Effective date of the FY 2021-22 schedule not found in the extracted text; 01.10.2021 assumed (order dated 30.09.2021). Rates were not hiked from FY 2020-21 (§2.438).",
    "Fixed charge assumed on exact sanctioned kW (no rounding rule stated).",
    "The 8% and 7% surcharges are as stated in the FY 2021-22 schedule; any later DERC change to them was not checked.",
    "Electricity tax/duty is excluded (note 14) and its rate was not in the documents read: not included.",
    "Optional ToD for three-phase domestic (20% peak surcharge / off-peak rebate, May–Sept) and 1% prepaid-meter rebate not modelled.",
  ],
  notes: [
    "PPAC/FPPAS (power purchase cost adjustment) is extra and set by DERC month by month per discom.",
    "NDMC area has its own DERC order and is not covered.",
    "Group housing single-point supply (1.2: ₹150/kW, ₹4.50/kWh) not covered.",
  ],
};
