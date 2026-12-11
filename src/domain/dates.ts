/** Formats a local "yyyy-mm-ddThh:mm" string without Date, so output never depends on a time zone. */
export function formatTime(local: string): string {
  const h = Number(local.slice(11, 13));
  const m = local.slice(14, 16);
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${String(h12).padStart(2, "0")}:${m} ${h < 12 ? "ص" : "م"}`;
}

export function formatDay(local: string): string {
  const [y, m, d] = local.slice(0, 10).split("-");
  return `${d}/${m}/${y}`;
}

function previousDay(day: string): string {
  const d = new Date(`${day}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() - 1);
  return d.toISOString().slice(0, 10);
}

export function dayLabel(local: string, today: string): string {
  const day = local.slice(0, 10);
  if (day === today) return "اليوم";
  if (day === previousDay(today)) return "أمس";
  return formatDay(local);
}

/** Converts a real timestamp to the local "yyyy-mm-ddThh:mm" form used above. */
export function toLocalString(iso: string): string {
  const d = new Date(iso);
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
}
