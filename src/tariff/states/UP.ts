import type { DomesticTariff, StateTariffFile } from "../../engine/generic";

// Uttar Pradesh LMV-1(c)(2) "Other metered domestic consumers – Others" (urban), DVVNL / MVVNL / PVVNL / PuVVNL / KESCO.
// Sources in docs/source/UP/. Tariff payable column; telescopic (order §8.2.1).
const rates: Omit<DomesticTariff, "effectiveFrom" | "effectiveTo"> = {
  groups: [{ maxUnits: null, slabs: [[100, 5.5], [150, 5.5], [300, 6.0], [null, 6.5]] }],
  // General provision 1: a fractional contracted load counts as the next higher kW.
  fixed: { perKw: [[null, 110]], kwRounding: "ceil" },
};

export const UP: StateTariffFile = {
  state: "UP",
  discom: "DVVNL / MVVNL / PVVNL / PuVVNL / KESCO",
  regulator: "UPERC",
  billingMonths: 1,
  periods: [
    { effectiveFrom: "2025-11-30", effectiveTo: "2026-07-09", ...rates }, // FY 2025-26 order (22.11.2025) Annexure LMV-1 3(c)(2)
    { effectiveFrom: "2026-07-10", effectiveTo: "2027-03-31", ...rates }, // FY 2026-27 order (02.07.2026): same payable rates
  ],
  sources: [
    {
      title: "UPERC Tariff Order FY 2025-26 for state DISCOMs (22.11.2025), as hosted by PVVNL",
      url: "https://pvvnl.org/uploads/pdf_file/1764224104.pdf",
      local: "docs/source/UP/UPERC-tariff-order-FY2025-26-PVVNL.pdf",
      pages: "Rate Schedule LMV-1 3(c)(2) (p.501–502); §12.1.2",
    },
    {
      title: "UPERC Tariff Order FY 2026-27 for state DISCOMs (02.07.2026), as hosted by PVVNL",
      url: "https://pvvnl.org/uploads/pdf_file/1783407079.pdf",
      local: "docs/source/UP/UPERC-tariff-order-FY2026-27-PVVNL.pdf",
      pages: "§8.2.1, §8.2.7 (p.358–360); §12.1.2 (p.407); General Provisions (p.408–416); Rate Schedule LMV-1 (p.417–422)",
    },
  ],
  gaps: [
    "Each order is in force 7 days after the DISCOMs' newspaper publication, a date not in the orders. Earliest possible dates used (order date + 8 days); the FY 2024-25 tariff (not read) applied before 30.11.2025.",
    "FY 2026-27 period end assumed 2027-03-31; the order stays in force until the next order (§12.1.2).",
    "Fixed charge is on contracted load; for TVM/demand meters the billable load is the higher of recorded maximum demand and 75% of contracted load (General Provision 6). The engine uses the connected load given.",
    "Rebates not modelled: 1% on 'RATE' for paying by the due date (GP 14), 2% for prepaid meters (GP 11).",
    "Electricity duty (UP Electricity Duty Act) is not in the order: not included.",
    "Bills are rounded to the nearest rupee (GP 9); the engine does not round.",
  ],
  notes: [
    "Urban tariff. Rural Schedule 'Others' pay ₹90/kW and 3.35 / 3.85 / 5.00 / 5.50 per unit after GoUP subsidy (LMV-1 3(a)(2)).",
    "Lifeline (1 kW, ≤100 units/month): ₹50/kW and ₹3.00/unit after GoUP subsidy. Single-point bulk supply: ₹110/kW, ₹7.00/unit.",
    "Noida Power Company (NPCL) has its own UPERC order and is not covered.",
    "FPPAS (fuel and power purchase adjustment) is extra and shown on bills (GP 22). Regulatory Surcharge is nil.",
    "No minimum charge is specified for LMV-1. Bills are monthly.",
  ],
};
