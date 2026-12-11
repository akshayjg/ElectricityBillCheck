import type { DomesticTariff, StateTariffFile } from "../../engine/generic";

// Telangana LT-I domestic (TGSPDCL & TGNPDCL). Sources in docs/source/telangana/.
const rates: Omit<DomesticTariff, "effectiveFrom" | "effectiveTo"> = {
  // §4.2.3: the month's units pick LT-I(A) ≤100, (B)(i) 101–200, (B)(ii) >200; slabs telescopic within each.
  groups: [
    { maxUnits: 100, slabs: [[50, 1.95], [100, 3.1]] },
    { maxUnits: 200, slabs: [[100, 3.4], [200, 4.8]] },
    { maxUnits: null, slabs: [[200, 5.1], [300, 7.7], [400, 9.0], [800, 9.5], [null, 10.0]] },
  ],
  fixed: { perKw: [[800, 10], [null, 50]], kwRounding: "ceil" }, // §4.2.4 ₹/kW/month
  customer: [[50, 40], [100, 70], [200, 90], [300, 100], [400, 120], [800, 140], [null, 160]], // customer-charge table
};

export const TG: StateTariffFile = {
  state: "TG",
  discom: "TGSPDCL / TGNPDCL",
  regulator: "TGERC",
  billingMonths: 1,
  periods: [
    { effectiveFrom: "2025-05-01", effectiveTo: "2026-03-31", ...rates },
    { effectiveFrom: "2026-04-01", effectiveTo: "2027-03-31", ...rates }, // FY 2026-27 order: domestic unchanged
  ],
  scheme: { kind: "zeroBillUpTo", units: 200, name: "Gruha Jyothi" }, // TGERC order 16.03.2024: white ration card + Aadhaar
  sources: [
    { title: "TGERC Retail Supply Tariff Order FY 2025-26", url: "https://www.tgerc.telangana.gov.in/file_upload/uploads/Tariff%20Orders/Current%20Year%20Orders/2025/RST%20Order%20FY%202025-26%20FINAL.pdf", local: "docs/source/telangana/TGERC-RST-order-FY2025-26.pdf", pages: "§4.2.3–4.2.4; customer charges table" },
    { title: "TGERC Retail Supply Tariff Order FY 2026-27", url: "https://www.tgerc.telangana.gov.in/file_upload/uploads/Tariff%20Orders/Current%20Year%20Orders/2026/RST%20Order%20FY%202026-27.pdf", local: "docs/source/telangana/TGERC-RST-order-FY2026-27.pdf", pages: "§4.1.1, §4.2.4" },
    { title: "TGERC order on Gruha Jyothi scheme (16.03.2024)", url: "https://tgerc.telangana.gov.in/file_upload/uploads/Tariff%20Orders/Current%20Year%20Orders/2024/Order%20regarding%20Gruha%20Jyothi%20Scheme.pdf", local: "docs/source/telangana/TGERC-Gruha-Jyothi-order.pdf" },
  ],
  gaps: [
    "Electricity duty (Telangana Electricity Duty Act, 1939) not in the order: not included.",
    "Fixed charge 'per kW': part of a kW assumed to count as a whole kW.",
    "Fuel surcharge (FSA) extra; how it is printed on bills unknown.",
  ],
  notes: ["Bills are monthly; late or early readings are scaled to a 30/31-day month by the DISCOMs (order §3.33.11)."],
};
