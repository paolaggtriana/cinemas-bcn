import fs from "node:fs/promises";
import adapters from "./adapters/index.mjs";

const read = async p => JSON.parse(await fs.readFile(p, "utf8"));
const cinemas = await read("data/cinemas.json");
const prev = await read("data/screenings.json").catch(() => ({ screenings: [] }));
const today = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Madrid" }).format(new Date());
const ok = r => r && r.title && /^\d{4}-\d\d-\d\d$/.test(r.date) && /^\d\d:\d\d$/.test(r.time);

let out = [];
for (const c of cinemas) {
  await new Promise(r => setTimeout(r, 1500)); // be polite to the sources
  try {
    const rows = (await (c.tucine ? adapters.tucine : adapters[c.chain])(c)).filter(ok);
    if (!rows.length) throw new Error("no valid rows");
    out.push(...rows.map(r => ({ ...r, cinema: c.id })));
    console.log("OK  ", c.id, rows.length);
  } catch (e) {
    // One broken site must not wipe its last known data or stop the others.
    const old = prev.screenings.filter(r => r.cinema === c.id);
    out.push(...old);
    console.warn("FAIL", c.id, e.message, `(kept ${old.length} old rows)`);
  }
}
out = out.filter(r => r.date >= today).sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
await fs.writeFile("data/screenings.json", JSON.stringify({ updated: new Date().toISOString(), screenings: out }));
