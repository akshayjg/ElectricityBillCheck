import type { Group, StateTariffFile } from "../../engine/generic";

// Karnataka LT-1 domestic (BESCOM; the same schedule applies to MESCOM, CESC, HESCOM, GESCOM). Sources in docs/source/KA/.
// KERC Combined Tariff Order 2025 (27-03-2025), Annexure-9 Tariff Schedule LT-1 (p.534): single slab, FY-wise.
const oneRate: Group[] = [{ maxUnits: null, slabs: [[null, 5.8]] }]; // 580 paise/kWh in both years

export const KA: StateTariffFile = {
  state: "KA",
  discom: "BESCOM",
  regulator: "KERC",
  billingMonths: 1,
  periods: [
    // Annexure-9 cover: from the first meter reading date on or after 01.04.2025 / 01.04.2026
    { effectiveFrom: "2025-04-01", effectiveTo: "2026-03-31", groups: oneRate, fixed: { perKw: [[null, 145]], minKw: 1 } },
    { effectiveFrom: "2026-04-01", effectiveTo: "2027-03-31", groups: oneRate, fixed: { perKw: [[null, 150]], minKw: 1 } },
  ],
  sources: [
    { title: "KERC Combined Tariff Order 2025 (27-03-2025): APR FY24 and ARR & Retail Supply Tariff FY2025-26 to FY2027-28, BESCOM/MESCOM/CESC/HESCOM/GESCOM", url: "https://kerc.karnataka.gov.in/uploads/96731743148968.pdf", local: "docs/source/KA/KERC-combined-tariff-order-2025.pdf", pages: "§6 LT-1 decision (p.217); §6.5.9; Annexure-9 cover (p.522), general conditions 5, 7, 23, Tariff Schedule LT-1 (pp.534–535)" },
    { title: "KERC Corrigendum to Combined Tariff Order 2025 (26-05-2025) — no LT-1 change", url: "https://kerc.karnataka.gov.in/uploads/media_to_upload1748322531.pdf", local: "docs/source/KA/KERC-TO2025-corrigendum.pdf" },
    { title: "KERC order in RP 8/2025 (03-03-2026) — revises LT-4a/LT-3a/LT-5/HT-2 only, not LT-1", url: "https://kerc.karnataka.gov.in/uploads/18281772541323.pdf", local: "docs/source/KA/KERC-RP08-2025-order-03-03-2026.pdf", pages: "p.22" },
    { title: "KERC Order on APR FY2024-25 for BESCOM (17-04-2026) — FY25 True up Charges", url: "https://kerc.karnataka.gov.in/uploads/17731776422105.pdf", local: "docs/source/KA/KERC-BESCOM-APR-order-2026.pdf", pages: "p.44; §4.21, §5.0 (pp.46–47)" },
  ],
  gaps: [
    "Fraction of a kW is rounded to the nearest quarter kW (general condition 23); the engine uses the exact load (minimum 1 kW is applied).",
    "Fixed charge is on sanctioned load; the engine uses the connected load given.",
    "Electricity tax: the order says tariffs are subject to tax decided by the State Government (condition 5) but gives no rate: not included.",
    "FY25 True up Charges (APR order 17-04-2026): BESCOM recovers each FY2024-25 consumer's share of the deficit in equal monthly instalments from May 2026 to April 2027, based on that consumer's FY2024-25 consumption (rate table is an image in the order): not included.",
    "Gruha Jyothi free-power scheme (APR order p.44 mentions the 'Grihajyothi scheme' launched August 2023): terms not confirmed from a Government order read, and a per-household entitlement cannot be expressed: not included.",
    "Bill is rounded to the nearest rupee (condition 7): engine shows paise.",
  ],
  notes: [
    "Tariff applies from the first meter reading date on or after 1 April of each year; the engine switches on the bill date.",
    "FPPCA (fuel and power purchase cost adjustment) is extra.",
    "Rebate of ₹25/kW of installed rooftop solar capacity (up to 10 kW) on fixed charges for LT domestic (LT-1 note (b)): not modelled.",
    "FY2027-28 in the same order: ₹160/kW/month and 575 paise/kWh (not yet a period).",
    "The LT-1 schedule is common to all five ESCOMs; FY25 true-up charges for MESCOM/CESC/HESCOM/GESCOM come from their own APR orders (not read).",
  ],
};
