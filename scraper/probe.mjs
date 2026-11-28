// Saves raw HTML of candidate listing pages into debug/ so adapters can be written against real markup.
import fs from "node:fs/promises";
import * as cheerio from "cheerio";

const UA = "Mozilla/5.0 (compatible; CineBCN-probe)";
const base = "https://www.barcelona.cat";
const log = [];
await fs.mkdir("debug", { recursive: true });

async function get(url, name) {
  try {
    const r = await fetch(url, { headers: { "user-agent": UA, "accept-language": "en" } });
    const t = await r.text();
    await fs.writeFile(`debug/${name}.html`, t);
    log.push(`${r.status} ${t.length}B ${url}`);
    return t;
  } catch (e) { log.push(`ERR ${url} ${e.message}`); return ""; }
}

// 1) City Council listing: discover every cinema and movie page from one index page.
const idx = await get(`${base}/barcelonacultura/cartellera/en/cinema/glories`, "index");
const $ = cheerio.load(idx);
const links = [...new Set($("a[href]").map((_, a) => $(a).attr("href")).get())];
const cinemas = links.filter(h => /\/cartellera\/en\/cinema\//.test(h));
const movies = links.filter(h => /\/cartellera\/en\/movie\//.test(h));
log.push(`found ${cinemas.length} cinema links, ${movies.length} movie links`);
for (const h of cinemas) await get(new URL(h, base).href, "cinema-" + h.split("/").pop());
for (const h of movies.slice(0, 4)) await get(new URL(h, base).href, "movie-" + h.split("/").pop());

// 2) Chain / independent sites that the City Council listing may not cover.
const sites = { mooby: "https://www.moobycinemas.com", cinesa: "https://www.cinesa.es",
  yelmo: "https://yelmocines.es", filmoteca: "https://www.filmoteca.cat", zumzeig: "https://zumzeig.cat" };
for (const [n, u] of Object.entries(sites)) await get(u, "site-" + n);

await fs.writeFile("debug/_log.txt", log.join("\n"));
console.log(log.join("\n"));
