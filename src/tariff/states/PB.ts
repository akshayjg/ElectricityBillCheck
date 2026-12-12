import type { StateTariffFile } from "../../engine/generic";

// Punjab Schedule DS (PSPCL). Sources in docs/source/PB/.
export const PB: StateTariffFile = {
  state: "PB",
  discom: "PSPCL",
  regulator: "PSERC",
  billingMonths: 2, // GoP memo quoted in Ch. 6 p.232 speaks of "600 units bi-monthly"; GC 7 doubles slabs for bimonthly bills
  periods: [
    {
      effectiveFrom: "2026-04-01", // Ch. 6 §6.11: applicable from 1 April 2026, operative till 31 March 2027
      effectiveTo: "2027-03-31",
      // Annexure II SVI.3.1–3.3 (p.262): the first 300 kWh rate depends on sanctioned load; above 300 kWh ₹7.05 for all.
      groups: [{ maxUnits: null, slabs: [[300, 4.25], [null, 7.05]] }], // >2–7 kW (also used above 20 kW, see gaps)
      groupsByLoad: [
        [2, [{ maxUnits: null, slabs: [[300, 3.85], [null, 7.05]] }]], // SVI.3.1 load up to 2 kW
        [7, [{ maxUnits: null, slabs: [[300, 4.25], [null, 7.05]] }]], // SVI.3.2 load >2 kW up to 7 kW
        [20, [{ maxUnits: null, slabs: [[300, 5.0], [null, 7.05]] }]], // SVI.3.3 load >7 kW up to 20 kW
      ],
      // SVI.3.1–3.3: ₹50 / 70 / 100 per kW; GC 9(b) (p.244): levied on 80% of sanctioned load → 40 / 56 / 80
      // >20 kW is ₹130/kVA (SVI.3.4) → 104 on 80%, treating kW ≈ kVA
      fixed: { perKwByLoad: [[2, 40], [7, 56], [20, 80], [null, 104]] },
    },
  ],
  // GoP memo dated 04.03.2026 (Ch. 6 p.232, para c): bill (energy, fixed, meter rent, levies) free up to
  // 300 units/month (600 bi-monthly); above that the entire consumption is payable.
  scheme: { kind: "zeroBillUpTo", units: 300, name: "Punjab free power (300 units/month)" },
  sources: [
    { title: "PSERC Tariff Order FY 2026-27 for PSPCL — index", url: "https://pserc.punjab.gov.in/pages/PSPCL-TO-2026-27.pdf", local: "docs/source/PB/PSPCL-TO-2026-27.pdf" },
    { title: "PSERC Tariff Order FY 2026-27 for PSPCL — Annexure II Schedule of Tariff", url: "https://pserc.punjab.gov.in/pages/Annexure-II-TO-2026-27.pdf", local: "docs/source/PB/Annexure-II-TO-2026-27.pdf", pages: "SVI.3, p.262" },
    { title: "PSERC Tariff Order FY 2026-27 for PSPCL — Annexure I General Conditions of Tariff", url: "https://pserc.punjab.gov.in/pages/Annexure-I-TO-2026-27.pdf", local: "docs/source/PB/Annexure-I-TO-2026-27.pdf", pages: "Conditions 2, 7, 8, 9, pp.243–244" },
    { title: "PSERC Tariff Order FY 2026-27 for PSPCL — Chapter 6 (signed 06.03.2026)", url: "https://pserc.punjab.gov.in/pages/Chapter%206%20TO-2026-27.pdf", local: "docs/source/PB/Chapter-6-TO-2026-27.pdf", pages: "Table 6.2 p.226; GoP subsidy memo p.232; §6.11" },
  ],
  gaps: [
    "Loads above 20 kW are billed on kVAh at ₹6.20 (all units, SVI.3.4); not modelled — the >2–7 kW rates are used.",
    "Fixed charge above 20 kW is ₹130/kVA of contract demand; modelled as ₹104/kW (80%) assuming kW ≈ kVA.",
    "Slabs assumed telescopic (first 300 kWh at the low rate); the schedule lists '0–300 kWh' and 'Above 300 kWh' without saying so explicitly.",
    "Electricity duty, infrastructure development cess and other government levies are excluded from the tariff (GC 2) and their rates were not in the documents read: not included.",
    "SC / non-SC BPL / BC / freedom-fighter households (GoP memo para b) get 300 units free and pay only for units above 300 plus full fixed charges; only the general rule (para c, whole bill payable above 300) is modelled.",
    "Billing cycle comes from the Supply Code 2024 (not read); bimonthly assumed from the GoP memo wording.",
  ],
  notes: [
    "FPPAS (fuel and power purchase adjustment surcharge) is extra (GC 8).",
    "Voltage surcharge/rebate (GC 13) and load surcharge (GC 23) not modelled.",
    "FY 2026-27 cut domestic energy rates (e.g. 2–7 kW: 5.72 → 4.25 up to 300 kWh; 7.75 → 7.05 above) and the 2–7 kW fixed charge from ₹75 to ₹70/kW (Table 6.2).",
  ],
};
