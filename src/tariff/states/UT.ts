import type { StateTariffFile } from "../../engine/generic";

// Uttarakhand, UPCL RTS-1 Domestic, "Other Domestic Consumers". Sources in docs/source/UT/.
export const UT: StateTariffFile = {
  state: "UT",
  discom: "UPCL",
  regulator: "UERC",
  billingMonths: 1, // monthly in plains divisions (load ≤ 4 kW); many hill divisions still bi-monthly (order §7.1.51)
  periods: [
    {
      // Order dated 30.03.2026, Annexure 1 "Rate Schedule Effective from 01.04.2026"; §5.1.4: "applicable from
      // April 1, 2026 and shall remain effective till revised". End date set to the FY end.
      effectiveFrom: "2026-04-01",
      effectiveTo: "2027-03-31",
      // Annexure 1 RTS-1 §2 (p. 365) and Table 5.6: 0–100 @ 3.65, 101–200 @ 5.25, 201–400 @ 7.15, >400 @ 7.80.
      groups: [{ maxUnits: null, slabs: [[100, 3.65], [200, 5.25], [400, 7.15], [null, 7.8]] }],
      // RTS-1 §2: ₹85/kW/month for loads above 1 kW up to 4 kW (sanctioned load); General Conditions §15:
      // fractional load rounded up to the next whole kW.
      // ₹75/kW up to 1 kW, ₹85/kW above 1 up to 4 kW, ₹100/kW above 4 kW (RTS-1 §2).
      fixed: { perKwByLoad: [[1, 75], [4, 85], [null, 100]], kwRounding: "ceil" },
      roundTotal: true, // General Conditions §15(ii): bills rounded to the nearest rupee
    },
  ],
  sources: [
    {
      title: "UERC Tariff Order for UPCL, FY 2026-27 (Petition 93 of 2025, 30.03.2026)",
      url: "https://cdnbbsr.s3waas.gov.in/s3cf05968255451bdefe3c5bc64d550517/uploads/2026/03/202603311394829151.pdf",
      local: "docs/source/UT/UERC-UPCL-tariff-order-FY2026-27.pdf",
      pages: "§5.1.4 (p. 244), §5.1.7 Table 5.6 (p. 245), §7.1.51 (pp. 351–353), Annexure 1 General Conditions §9, §15 (pp. 360–364), RTS-1 (p. 365)",
    },
    {
      title: "UERC Corrigendum dated 06.04.2026 to the UPCL FY 2026-27 order (RTS-2 only; adds 'taxes and duties extra')",
      url: "https://cdnbbsr.s3waas.gov.in/s3cf05968255451bdefe3c5bc64d550517/uploads/2026/04/2026040716801548.pdf",
      local: "docs/source/UT/UERC-corrigendum-2026-04-06.pdf",
    },
  ],
  gaps: [
    "The order does not use the word 'telescopic' for RTS-1; slabs are modelled telescopically from the slab wording ('101–200 units per month') and by contrast with categories where the order says 'on the entire energy consumed'.",
    "Electricity duty (UP Electricity (Duty) Act as applicable in Uttarakhand) and green energy cess are not stated in the order: not included.",
    "BPL/Kutir Jyoti (≤1 kW, ≤60 units: ₹18/connection + ₹1.85/kWh) and RTS-1A snowbound areas (₹18/connection + ₹1.85/kWh) are not modelled.",
  ],
  notes: [
    "Two-month bills: UPCL bills monthly in the plains divisions but bi-monthly in hill divisions such as Tehri, Uttarkashi, Pauri, Pithoragarh (§7.1.51); choose months = 2 there.",
    "Prepaid metering: 4% rebate on energy charges for RTS-1 (General Conditions §9). Solar water heater rebate ₹75/month per 50 litres (§8).",
    "Premises up to 2 kW and 200 units/month with partial non-domestic use stay on RTS-1; above either limit all energy goes to the other schedule (RTS-1 §1).",
    "Fuel and power purchase cost adjustment (FPPCA) is levied monthly and is extra.",
  ],
};
