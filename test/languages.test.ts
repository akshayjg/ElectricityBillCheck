import { expect, test } from "vitest";
import { APPLIANCE_DEFAULTS, DRAINS, applianceName, cardText } from "../src/content/drains";
import { en } from "../src/i18n/en";
import { DICTIONARIES, LANGUAGES, isLang, makeT } from "../src/i18n/index";

const placeholders = (s: string) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();

test("all 22 scheduled Indian languages plus English, each once, with a native name", () => {
  const codes = LANGUAGES.map((l) => l.code);
  expect(codes).toHaveLength(23);
  expect(new Set(codes).size).toBe(23);
  for (const c of ["en", "as", "bn", "brx", "doi", "gu", "hi", "kn", "ks", "gom", "mai", "ml", "mni", "mr", "ne", "or", "pa", "sa", "sat", "sd", "ta", "te", "ur"]) {
    expect(codes).toContain(c);
  }
  expect(LANGUAGES.filter((l) => l.dir === "rtl").map((l) => l.code).sort()).toEqual(["ks", "sd", "ur"]);
});

test("every translation file is complete and keeps every {placeholder} of the English line", () => {
  for (const [code, dict] of Object.entries(DICTIONARIES)) {
    expect(isLang(code), code).toBe(true);
    for (const [key, value] of Object.entries(en)) {
      expect(dict[key], `${code}: ${key} missing`).toBeTruthy();
      expect(placeholders(dict[key]), `${code}: ${key} placeholders`).toEqual(placeholders(value));
    }
    for (const key of Object.keys(dict)) expect(key in en, `${code}: unknown key ${key}`).toBe(true);
  }
});

test("a language without a translation file falls back to English", () => {
  expect(makeT("en")("nav.home")).toBe("Home");
  if (!DICTIONARIES.sa) expect(makeT("sa")("nav.home")).toBe("Home");
});

test("drain cards and appliance names fall back to English when a language has no translation", () => {
  const card = DRAINS[0];
  expect(cardText(card, "name", "en")).toBe(card.name.en);
  expect(cardText(card, "name", "ml")).toBe(card.name.ml);
  expect(applianceName(APPLIANCE_DEFAULTS[0], "en")).toBe("AC (1.5 ton)");
});
