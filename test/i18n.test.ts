import { expect, test } from "vitest";
import { en } from "../src/i18n/en";
import { formatRupees, makeT } from "../src/i18n/index";
import { ml } from "../src/i18n/ml";

test("ml and en have exactly the same keys", () => {
  expect(Object.keys(ml).sort()).toEqual(Object.keys(en).sort());
});

test("placeholders are filled", () => {
  expect(makeT("en")("home.budget", { n: 6.4 })).toContain("6.4");
  expect(makeT("ml")("home.budget", { n: 6.4 })).toContain("6.4");
});

test("unknown keys fall back to the key itself", () => {
  expect(makeT("ml")("no.such.key")).toBe("no.such.key");
});

test("rupees use Indian grouping", () => {
  expect(formatRupees(123456.5)).toBe("₹1,23,457");
  expect(formatRupees(1111.65)).toBe("₹1,112");
});
