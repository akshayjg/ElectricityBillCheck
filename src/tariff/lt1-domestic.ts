// LT-1 domestic tariff, from docs/source/KSEB-tariff-circular-2025-2027.pdf (Table-1 p.6, Table-2 p.7, general rules p.3).
// All slab limits are MONTHLY; a two-month bill doubles them (Annexure-F, Table-3).

export type Tariff = {
  effectiveFrom: string; // ISO date, inclusive
  effectiveTo: string; // ISO date, inclusive
  telescopicLimit: number; // monthly units; above this ONE rate applies to all units
  telescopic: [upTo: number, rate: number][]; // ₹/unit, each slab at its own rate
  nonTelescopic: [upTo: number | null, rate: number][]; // ₹/unit on every unit
  fixed: [upTo: number | null, singlePhase: number, threePhase: number][]; // ₹/month
  concessionRate: number; // ₹/unit for BPL with small load
  bplMaxLoadW: number;
  bplMaxMonthlyUnits: number;
  npgMaxLoadW: number; // free supply
  npgMaxMonthlyUnits: number;
  dutyPct: number; // electricity duty on total energy charge, before subsidy
  todPct: { day: number; peak: number; offPeak: number }; // % of slab rate (Table-5)
};

const common = {
  telescopicLimit: 250,
  concessionRate: 1.5,
  bplMaxLoadW: 1000,
  bplMaxMonthlyUnits: 50,
  npgMaxLoadW: 500,
  npgMaxMonthlyUnits: 30,
  dutyPct: 10,
  todPct: { day: 90, peak: 125, offPeak: 100 },
};

export const LT1_DOMESTIC: Tariff[] = [
  {
    ...common,
    effectiveFrom: "2024-12-05",
    effectiveTo: "2025-03-31",
    telescopic: [[50, 3.3], [100, 4.15], [150, 5.25], [200, 7.1], [250, 8.35]],
    nonTelescopic: [[300, 6.55], [350, 7.4], [400, 7.75], [500, 8.05], [null, 9.0]],
    fixed: [[50, 45, 120], [100, 75, 160], [150, 95, 190], [200, 130, 200], [250, 145, 220],
      [300, 190, 225], [350, 215, 235], [400, 235, 240], [500, 265, 265], [null, 290, 290]],
  },
  {
    ...common,
    effectiveFrom: "2025-04-01",
    effectiveTo: "2027-03-31", // a new KSERC order is expected from 2027-04-01: add it here
    telescopic: [[50, 3.35], [100, 4.25], [150, 5.35], [200, 7.2], [250, 8.5]],
    nonTelescopic: [[300, 6.75], [350, 7.6], [400, 7.95], [500, 8.25], [null, 9.2]],
    fixed: [[50, 50, 130], [100, 85, 175], [150, 105, 205], [200, 140, 215], [250, 160, 235],
      [300, 220, 240], [350, 240, 250], [400, 260, 260], [500, 285, 285], [null, 310, 310]],
  },
];
