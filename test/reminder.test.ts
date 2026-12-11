import { expect, test } from "vitest";
import { googleCalendarUrl, icsText, isAndroid } from "../src/reminder";

test("Google Calendar link repeats every 3 days", () => {
  const u = new URL(googleCalendarUrl("Check meter", "https://x", "2026-12-12"));
  expect(u.origin + u.pathname).toBe("https://calendar.google.com/calendar/render");
  expect(u.searchParams.get("action")).toBe("TEMPLATE");
  expect(u.searchParams.get("text")).toBe("Check meter");
  expect(u.searchParams.get("recur")).toBe("RRULE:FREQ=DAILY;INTERVAL=3");
  expect(u.searchParams.get("dates")).toBe("20261212/20261213");
});

test(".ics has the same rule, CRLF line ends and an all-day date", () => {
  const ics = icsText("Check meter", "https://x", "2026-12-12");
  expect(ics).toMatch(/RRULE:FREQ=DAILY;INTERVAL=3/);
  expect(ics).toMatch(/DTSTART;VALUE=DATE:20261212/);
  expect(ics.startsWith("BEGIN:VCALENDAR\r\n")).toBe(true);
  expect(ics).toMatch(/UID:/);
});

test("detects Android", () => {
  expect(isAndroid("Mozilla/5.0 (Linux; Android 13)")).toBe(true);
  expect(isAndroid("Mozilla/5.0 (iPhone; CPU iPhone OS 17_0)")).toBe(false);
});
