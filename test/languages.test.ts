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

import { CONTENT_TRANSLATIONS } from "../src/content/drains";

test("every content translation covers all drain cards (all four fields) and all appliances", () => {
  for (const [code, c] of Object.entries(CONTENT_TRANSLATIONS)) {
    expect(isLang(code), code).toBe(true);
    for (const d of DRAINS) for (const f of ["name", "why", "check", "fix"] as const) {
      expect(c!.cards[d.id]?.[f], `${code}: ${d.id}.${f}`).toBeTruthy();
    }
    for (const a of APPLIANCE_DEFAULTS) expect(c!.appliances[a.id], `${code}: appliance ${a.id}`).toBeTruthy();
  }
});

test("numbered-step lines keep the same number of steps as English", () => {
  const steps = Object.keys(en).filter((k) => en[k].includes("|"));
  for (const [code, dict] of Object.entries(DICTIONARIES)) {
    for (const k of steps) expect(dict![k].split("|").length, `${code}: ${k}`).toBe(en[k].split("|").length);
  }
});
