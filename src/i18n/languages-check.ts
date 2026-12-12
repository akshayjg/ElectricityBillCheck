import { LANGUAGES, type Lang } from "./languages";
// Kept apart from index.ts so the store can validate a language without loading every dictionary.
export const isLang = (x: unknown): x is Lang => LANGUAGES.some((l) => l.code === x);
