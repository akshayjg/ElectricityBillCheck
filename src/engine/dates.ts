// Calendar dates as "YYYY-MM-DD"; maths in UTC so time zones and clocks never shift a day.
const DAY = 86_400_000;

const utc = (d: string) => {
  const [y, m, day] = d.split("-").map(Number);
  return Date.UTC(y, m - 1, day);
};

export const daysBetween = (a: string, b: string): number => Math.round((utc(b) - utc(a)) / DAY);

export const addDays = (d: string, n: number): string => new Date(utc(d) + n * DAY).toISOString().slice(0, 10);

export function today(): string {
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}
