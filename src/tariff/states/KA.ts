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
    { effectiveFrom: "2025-04-01", effectiveTo: "2026-03-31", groups: oneRate, fixed: { perKw: [[null, 145]], minKw: 1, kwRounding: "roundQuarter" }, roundTotal: true },
    { effectiveFrom: "2026-04-01", effectiveTo: "2027-03-31", groups: oneRate, fixed: { perKw: [[null, 150]], minKw: 1, kwRounding: "roundQuarter" }, roundTotal: true },
  ],
  // Gruha Jyothi (Govt. FAQ): free units = the household's FY 2022-23 average + 10%, under 200; above that entitlement
  // "the net bill has to be paid". The household enters its own entitlement (printed on the bill) as its limit.
  scheme: { kind: "personalAllowance", maxUnits: 200, name: "Gruha Jyothi" },
  sources: [
    {
      title: "Government of Karnataka — Gruha Jyothi FAQ (Q18 entitlement, Q23 net bill above entitlement)",
      url: "https://ceg.karnataka.gov.in/assets/front/pdf/FAQ%20for%20%20Gruha%20Jyothi.pdf",
      local: "docs/source/KA/Gruha-Jyothi-FAQ.pdf",
    },
    { title: "KERC Combined Tariff Order 2025 (27-03-2025): APR FY24 and ARR & Retail Supply Tariff FY2025-26 to FY2027-28, BESCOM/MESCOM/CESC/HESCOM/GESCOM", url: "https://kerc.karnataka.gov.in/uploads/96731743148968.pdf", local: "docs/source/KA/KERC-combined-tariff-order-2025.pdf", pages: "§6 LT-1 decision (p.217); §6.5.9; Annexure-9 cover (p.522), general conditions 5, 7, 23, Tariff Schedule LT-1 (pp.534–535)" },
    { title: "KERC Corrigendum to Combined Tariff Order 2025 (26-05-2025) — no LT-1 change", url: "https://kerc.karnataka.gov.in/uploads/media_to_upload1748322531.pdf", local: "docs/source/KA/KERC-TO2025-corrigendum.pdf" },
    { title: "KERC order in RP 8/2025 (03-03-2026) — revises LT-4a/LT-3a/LT-5/HT-2 only, not LT-1", url: "https://kerc.karnataka.gov.in/uploads/18281772541323.pdf", local: "docs/source/KA/KERC-RP08-2025-order-03-03-2026.pdf", pages: "p.22" },
    { title: "KERC Order on APR FY2024-25 for BESCOM (17-04-2026) — FY25 True up Charges", url: "https://kerc.karnataka.gov.in/uploads/17731776422105.pdf", local: "docs/source/KA/KERC-BESCOM-APR-order-2026.pdf", pages: "p.44; §4.21, §5.0 (pp.46–47)" },
  ],
  gaps: [
    "Fixed charge is on sanctioned load; the engine uses the connected load given.",
    "Electricity tax: the order says tariffs are subject to tax decided by the State Government (condition 5) but gives no rate: not included.",
    "FY25 True up Charges (APR order 17-04-2026): BESCOM recovers each FY2024-25 consumer's share of the deficit in equal monthly instalments from May 2026 to April 2027, based on that consumer's FY2024-25 consumption (rate table is an image in the order): not included.",
    "Gruha Jyothi above the entitlement: the FAQ says only that 'the net bill has to be paid'; modelled as the full bill minus the energy charge of the entitled units (fixed charge payable). Above 200 units no relief is modelled; the FAQ is silent on that case.",
  ],
  notes: [
    "Tariff applies from the first meter reading date on or after 1 April of each year; the engine switches on the bill date.",
    "FPPCA (fuel and power purchase cost adjustment) is extra.",
    "Rebate of ₹25/kW of installed rooftop solar capacity (up to 10 kW) on fixed charges for LT domestic (LT-1 note (b)): not modelled.",
    "FY2027-28 in the same order: ₹160/kW/month and 575 paise/kWh (not yet a period).",
    "The LT-1 schedule is common to all five ESCOMs; FY25 true-up charges for MESCOM/CESC/HESCOM/GESCOM come from their own APR orders (not read).",
  ],
};
