// "Remind me" without a server: a repeating calendar event. Android gets a Google Calendar link
// because downloaded .ics files often don't open a calendar there.
import { addDays } from "./engine/dates";

const RRULE = "RRULE:FREQ=DAILY;INTERVAL=3";
const compact = (d: string) => d.replaceAll("-", "");

export function googleCalendarUrl(title: string, details: string, startDate: string): string {
  const u = new URL("https://calendar.google.com/calendar/render");
  u.searchParams.set("action", "TEMPLATE");
  u.searchParams.set("text", title);
  u.searchParams.set("details", details);
  u.searchParams.set("dates", `${compact(startDate)}/${compact(addDays(startDate, 1))}`);
  u.searchParams.set("recur", RRULE);
  return u.toString();
}

const esc = (s: string) => s.replace(/[\;,]/g, (c) => `\\${c}`).replace(/\n/g, "\\n");

export function icsText(title: string, details: string, startDate: string): string {
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Electricity Detective//EN",
    "BEGIN:VEVENT",
    `UID:meter-reminder-${compact(startDate)}@electricity-detective`,
    `DTSTAMP:${compact(startDate)}T000000Z`,
    `DTSTART;VALUE=DATE:${compact(startDate)}`,
    `DTEND;VALUE=DATE:${compact(addDays(startDate, 1))}`,
    RRULE,
    `SUMMARY:${esc(title)}`,
    `DESCRIPTION:${esc(details)}`,
    "END:VEVENT",
    "END:VCALENDAR",
    "",
  ].join("\r\n");
}

export const isAndroid = (ua: string): boolean => /Android/i.test(ua);
