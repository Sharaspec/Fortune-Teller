/** Plain "Add to Google Calendar" link (owner decision: no Calendar API, no .ics). Floating local time, 15 minutes. */
export function googleCalendarLink(title: string, details: string, date: string, hour = 9, minute = 0): string {
  const [y, m, d] = date.split("-");
  const p = (n: number) => String(n).padStart(2, "0");
  const start = `${y}${m}${d}T${p(hour)}${p(minute)}00`;
  const endMin = hour * 60 + minute + 15;
  const end = `${y}${m}${d}T${p(Math.floor(endMin / 60) % 24)}${p(endMin % 60)}00`;
  const q = new URLSearchParams({ action: "TEMPLATE", text: title, details, dates: `${start}/${end}` });
  return `https://calendar.google.com/calendar/render?${q.toString()}`;
}
