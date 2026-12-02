const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

export function formatUtcDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return `${pad2(d.getUTCDate())} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
}

export function formatUtcDateTime(iso: string, includeSeconds = false): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  const datePart = formatUtcDate(iso);
  const timePart = includeSeconds
    ? `${pad2(d.getUTCHours())}:${pad2(d.getUTCMinutes())}:${pad2(
        d.getUTCSeconds()
      )} UTC`
    : `${pad2(d.getUTCHours())}:${pad2(d.getUTCMinutes())} UTC`;
  return `${datePart} · ${timePart}`;
}

export function formatUtcDateTimeComma(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return `${formatUtcDate(iso)}, ${pad2(d.getUTCHours())}:${pad2(
    d.getUTCMinutes()
  )} UTC`;
}
