import { en } from "./en";
import { LANGUAGES, type Lang } from "./languages";

export { LANGUAGES, type Lang };
export type T = (key: string, vars?: Record<string, string | number>) => string;
type Dict = Record<string, string>;

export { isLang } from "./languages-check";
import { isLang } from "./languages-check";

// Every src/i18n/<code>.ts translation file is loaded automatically (named export or default).
const modules = import.meta.glob<Record<string, Dict>>(["./??.ts", "./???.ts"], { eager: true });
export const DICTIONARIES: Partial<Record<Lang, Dict>> = Object.fromEntries(
  Object.entries(modules)
    .map(([path, mod]) => [path.slice(2, -3), mod] as const)
    .filter(([code]) => code !== "en" && isLang(code))
    .map(([code, mod]) => [code, (mod.default ?? mod[code]) as Dict]),
);

export const dirOf = (lang: Lang): "ltr" | "rtl" => LANGUAGES.find((l) => l.code === lang)!.dir;

export function makeT(lang: Lang): T {
  const dict = DICTIONARIES[lang] ?? en;
  return (key, vars = {}) =>
    (dict[key] ?? en[key] ?? key).replace(/\{(\w+)\}/g, (m, name: string) => (name in vars ? String(vars[name]) : m));
}

const rupeeFmt = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 });
export const formatRupees = (n: number): string => `₹${rupeeFmt.format(n)}`;
