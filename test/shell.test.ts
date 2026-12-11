// @vitest-environment happy-dom
import { readFileSync } from "node:fs";
import { expect, test } from "vitest";

test("index.html declares English and loads main.ts", () => {
  const html = readFileSync("index.html", "utf8");
  expect(html).toMatch(/<html lang="en">/);
  expect(html).toMatch(/src="\/src\/ui\/main\.ts"/);
});
