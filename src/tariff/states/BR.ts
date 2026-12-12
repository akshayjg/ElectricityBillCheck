import type { StateTariffFile } from "../../engine/generic";

// Bihar DS-II (urban domestic), uniform for NBPDCL & SBPDCL. Sources in docs/source/BR/.
export const BR: StateTariffFile = {
  state: "BR",
  discom: "NBPDCL / SBPDCL",
  regulator: "BERC",
  billingMonths: 1,
  periods: [
    {
      effectiveFrom: "2026-04-01",
      effectiveTo: "2027-03-31",
      // §9.3.1 / Appendix-1 §2.3: the two DS-II slabs merged into one rate, 742 paise/kWh on all units.
      groups: [{ maxUnits: null, slabs: [[null, 7.42]] }],
      // Appendix-1 §2.3: Rs 80 per kW "or part thereof" per month.
      fixed: { perKw: [[null, 80]], kwRounding: "ceil" },
    },
  ],
  // Govt of Bihar: from July 2025 domestic consumers using ≤125 units a month "are not required to pay".
  scheme: { kind: "zeroBillUpTo", units: 125, name: "Mukhyamantri Vidyut Upbhokta Sahayata Yojana" },
  sources: [
    {
      title: "BERC Tariff Order for NBPDCL & SBPDCL, FY 2026-27 (Case 50/2025 & 51/2025, 18.03.2026)",
      url: "https://nbpdcl.co.in/Tariff_Regulation_PDF/386/K.%209679/TARIFF%20ORDER%20%20FOR%20FY%202026-27.PDF",
      local: "docs/source/BR/BERC-tariff-order-FY2026-27.pdf",
      pages: "order p.514 approved retail tariff table; §3.3.28 electricity duty",
    },
    {
      title: "BERC Tariff Schedule book FY 2026-27 (order summary + Appendix-1 tariff schedule)",
      url: "https://nbpdcl.co.in/Tariff_Regulation_PDF/389/K.%203326/TARIFF%20SCHEDULE%20FY%202026-27%2004.06.2026.PDF",
      local: "docs/source/BR/tariff-schedule-FY2026-27.pdf",
      pages: "§9.3.1 (pp.52-53), p.60 approved tariff, Appendix-1 §1.0-2.3 (pp.63-66), rebates (4)-(7)",
    },
    {
      title: "Government of Bihar, 'Empowering lives' page (Mukhyamantri Vidyut Upbhokta Sahayta Yojna)",
      url: "https://betastate.bihar.gov.in/empowerlives",
      local: "docs/source/BR/bihar-gov-empowerlives.html",
    },
  ],
  gaps: [
    "Billing demand is the higher of recorded maximum demand and 75% of contract demand; demand above 105% of contract demand is billed at twice the rate. The calculator uses the connected load as the billing kW.",
    "Fixed charge is pro-rated if supply is under 21 hours/day in the month; not modelled.",
    "Electricity duty: the order says it is levied by the State Government (a stakeholder cites 6%, order §3.3.28), but no official rate document was read: not included.",
    "Free-power scheme: the Government of Bihar page says consumers using up to 125 units/month pay nothing (modelled as a zero bill), and that above 125 units 'the subsidy as given earlier is continuing'. The amount of that earlier per-unit subsidy is not in any document read, so bills above 125 units are shown at the full BERC tariff.",
    "Whether the ≤125-unit relief also covers fixed charge and duty is inferred from 'not required to pay'; check on real bills.",
    "Rebates not modelled: 1.5% prompt payment, 1% online payment, Rs 0.25/unit for prepaid smart meters, rural consistent-payment rebate.",
    "ToD tariff is mandatory for LT consumers with contract demand above 10 kW (schedule §9.3.5/(13)); not modelled.",
  ],
  notes: [
    "BERC sets one tariff for both NBPDCL and SBPDCL, so this file covers the whole state.",
    "DS-I (rural) has the same energy rate (7.42) but Rs 40/kW fixed; Kutir Jyoti (BPL, ≤250 W, ≤50 units) pays Rs 20/connection + 7.42; DS-III group connections pay 9.03 + Rs 80/kW.",
    "Monthly billing. FPPAS (fuel and power purchase adjustment) is extra.",
  ],
};
