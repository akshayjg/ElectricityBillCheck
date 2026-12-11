// Telangana LT-I domestic, from docs/source/telangana/TGERC-RST-order-FY2025-26.pdf
// (§4.2.3 categories, §4.2.4 energy + fixed charges, customer-charge table), effective 01.05.2025–31.03.2026,
// and docs/source/telangana/TGERC-RST-order-FY2026-27.pdf (§4.1.1, §4.2.4): unchanged for domestic, 01.04.2026–31.03.2027.
// Gruha Jyothi: docs/source/telangana/TGERC-Gruha-Jyothi-order.pdf (16.03.2024): zero bill if the month's use is ≤ 200 units.
// Electricity duty (Telangana Electricity Duty Act, 1939) and fuel surcharge are extra and NOT included.

export type TgCategory = "A" | "B1" | "B2";
export type TgTariff = {
  effectiveFrom: string;
  effectiveTo: string;
  categories: { id: TgCategory; maxUnits: number | null; slabs: [upTo: number | null, rate: number][] }[];
  fixedPerKw: [upToUnits: number | null, rupees: number][]; // ₹/kW/month by the month's units
  customer: [upToUnits: number | null, rupees: number][]; // ₹/month by the month's units
  gruhaJyothiUnits: number;
};

const FY2025_RATES: Omit<TgTariff, "effectiveFrom" | "effectiveTo"> = {
  categories: [
    { id: "A", maxUnits: 100, slabs: [[50, 1.95], [100, 3.1]] },
    { id: "B1", maxUnits: 200, slabs: [[100, 3.4], [200, 4.8]] },
    { id: "B2", maxUnits: null, slabs: [[200, 5.1], [300, 7.7], [400, 9.0], [800, 9.5], [null, 10.0]] },
  ],
  fixedPerKw: [[800, 10], [null, 50]],
  customer: [[50, 40], [100, 70], [200, 90], [300, 100], [400, 120], [800, 140], [null, 160]],
  gruhaJyothiUnits: 200,
};

export const TG_LT1: TgTariff[] = [
  { effectiveFrom: "2025-05-01", effectiveTo: "2026-03-31", ...FY2025_RATES },
  { effectiveFrom: "2026-04-01", effectiveTo: "2027-03-31", ...FY2025_RATES }, // FY 2026-27 order: domestic unchanged
];
