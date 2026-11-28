export const HEADERS = {
  "user-agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36",
  "accept": "text/html,application/xhtml+xml;q=0.9,*/*;q=0.8",
  "accept-language": "es-ES,es;q=0.9,ca;q=0.8,en;q=0.7",
};
export async function get(url) {
  const r = await fetch(url, { headers: HEADERS, redirect: "follow" });
  if (!r.ok) throw new Error(`${r.status} ${url}`);
  return r.text();
}
export const todayMadrid = () => new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Madrid" }).format(new Date());
export function addDays(iso, n) {
  const d = new Date(iso + "T12:00:00Z");
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}
export const pad = t => t.replace(/^(\d):/, "0$1:");
// Remove exact duplicate rows
export function dedupe(rows) {
  const seen = new Set();
  return rows.filter(r => { const k = [r.title, r.date, r.time, r.version].join("|"); return seen.has(k) ? false : seen.add(k); });
}
