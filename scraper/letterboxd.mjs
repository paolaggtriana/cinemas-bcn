// Syncs a PUBLIC Letterboxd watchlist into data/watchlist.json.
// Usage: LETTERBOXD_USER=yourname node scraper/letterboxd.mjs
// On any failure the previous data/watchlist.json is kept.
import fs from "node:fs/promises";
import * as cheerio from "cheerio";
import { get } from "./lib.mjs";

export function parse(html) {
  const $ = cheerio.load(html);
  const out = [], seen = new Set();
  // Letterboxd has used several poster markups; read whichever data attributes are present.
  $("[data-film-name], [data-item-name], [data-item-full-display-name]").each((_, e) => {
    const a = e.attribs;
    let title = a["data-film-name"], year = a["data-film-release-year"];
    const full = a["data-item-full-display-name"] || a["data-item-name"];
    if (!title && full) {
      const m = full.match(/^(.*?)\s*\((\d{4})\)\s*$/);
      title = m ? m[1] : full;
      year = year || m?.[2];
    }
    if (!title) return;
    const slug = a["data-film-slug"] || a["data-item-slug"] || a["data-target-link"] || "";
    const key = slug || `${title}|${year}`;
    if (seen.has(key)) return;
    seen.add(key);
    out.push({ title: title.trim(), year: year ? +year : undefined, slug: slug || undefined });
  });
  return out;
}

async function main() {
  const user = (process.env.LETTERBOXD_USER || "").trim();
  if (!user) { console.log("LETTERBOXD_USER not set; skipping watchlist sync"); return; }
  const films = [], seen = new Set();
  try {
    for (let p = 1; p <= 60; p++) {
      let rows;
      try { rows = parse(await get(`https://letterboxd.com/${user}/watchlist/${p > 1 ? `page/${p}/` : ""}`)); }
      catch (e) { if (p > 1 && /^404/.test(e.message)) break; throw e; }
      const fresh = rows.filter(r => !seen.has(r.slug || r.title + r.year));
      if (!fresh.length) break;
      fresh.forEach(r => seen.add(r.slug || r.title + r.year));
      films.push(...fresh);
      await new Promise(r => setTimeout(r, 1500));
    }
    if (!films.length) throw new Error("no films found (private profile, wrong username, or page layout changed)");
    await fs.writeFile("data/watchlist.json", JSON.stringify({ user, updated: new Date().toISOString(), films }));
    console.log(`OK watchlist @${user}: ${films.length} films`);
  } catch (e) {
    console.warn(`FAIL watchlist @${user}: ${e.message} (keeping previous file)`);
  }
}
if (import.meta.url === `file://${process.argv[1]}`) await main();
