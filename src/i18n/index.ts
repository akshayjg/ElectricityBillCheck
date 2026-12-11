import { en } from "./en";
import { ml } from "./ml";

export type Lang = "ml" | "en";
export type T = (key: string, vars?: Record<string, string | number>) => string;

export function makeT(lang: Lang): T {
  const dict = lang === "ml" ? ml : en;
  return (key, vars = {}) =>
    (dict[key] ?? en[key] ?? key).replace(/\{(\w+)\}/g, (m, name: string) => (name in vars ? String(vars[name]) : m));
}

const rupeeFmt = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 });
export const formatRupees = (n: number): string => `₹${rupeeFmt.format(n)}`;
