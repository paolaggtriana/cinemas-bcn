// Discovers which Barcelona cinemas exist on tucine.app and how much data each page has.
// Writes a small summary to debug/tucine-cinemas.txt (no big HTML files).
import fs from "node:fs/promises";
import * as cheerio from "cheerio";
import { get } from "./lib.mjs";

await fs.mkdir("debug", { recursive: true });
const city = "https://tucine.app/ciudad/barcelona/";
const html = await get(city);
await fs.writeFile("debug/tucine-city.html", html);
const $ = cheerio.load(html);
const links = [...new Set($("a[href*='/cine/']").map((_, a) => new URL($(a).attr("href"), city).href).get())]
  .filter(u => /\/cine\/\d+-/.test(u));
const lines = [`city page: ${html.length}B, ${links.length} cinema links`];
for (const u of links) {
  try {
    const p = cheerio.load(await get(u));
    const dts = p("button.time-chip[datetime]").map((_, b) => p(b).attr("datetime").slice(0, 10)).get().sort();
    const name = p("h1").first().text().replace(/\s+/g, " ").trim();
    lines.push(`${u} | ${name} | ${dts.length} showtimes | ${dts[0] || "-"} .. ${dts.at(-1) || "-"}`);
  } catch (e) { lines.push(`${u} | ERR ${e.message}`); }
  await new Promise(r => setTimeout(r, 1000));
}
await fs.writeFile("debug/tucine-cinemas.txt", lines.join("\n"));
console.log(lines.join("\n"));
