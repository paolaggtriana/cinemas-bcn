// Saves raw responses into debug/ so adapters can be written against real markup.
// Works from GitHub Actions (probe.yml) or locally: node scraper/probe.mjs
import fs from "node:fs/promises";

const H = {
  "user-agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36",
  "accept": "text/html,application/xhtml+xml,application/json;q=0.9,*/*;q=0.8",
  "accept-language": "es-ES,es;q=0.9,en;q=0.8",
};
const T = {
  // Independent cinemas (listing pages used by an existing open-source scraper)
  "filmoteca": "https://www.filmoteca.cat/web/ca/view-agenda-setmanal",
  "phenomena": "https://phenomena-experience.com/index?pag=cartelera",
  "verdi": "https://barcelona.cines-verdi.com/cartellera",
  "mooby-balmes": "https://www.moobycinemas.com/balmes",
  "zumzeig": "https://www.zumzeigcine.coop/es/cine/calendari/",
  "girona": "https://www.cinemesgirona.cat/cartelera",
  "renoir": "https://www.cinesrenoir.com/cine/renoir-floridablanca/cartelera/",
  "texas": "https://espaitexas.cat/cartellera-cinema/",
  // Aggregators, as a fallback for chains that block cloud servers (Cinesa, Yelmo)
  "agg-cartelera-film": "https://cartelera.film/barcelona",
  "agg-tucine-verdi": "https://tucine.app/cine/1592-cinemes-verdi-barcelona/",
  "agg-sensacine-verdi": "https://www.sensacine.com/cines/cine/E0608/",
  "agg-vobarna": "https://vobarna.com/es/",
};
await fs.mkdir("debug", { recursive: true });
const log = [];
for (const [name, url] of Object.entries(T)) {
  try {
    const r = await fetch(url, { headers: H, redirect: "follow" });
    const t = await r.text();
    await fs.writeFile(`debug/${name}.html`, t);
    log.push(`${r.status} ${t.length}B ${name} -> ${r.url} [${r.headers.get("server") || ""}]`);
  } catch (e) { log.push(`ERR ${name} ${url} ${e.cause?.code || e.message}`); }
  await new Promise(r => setTimeout(r, 1500)); // be polite
}
await fs.writeFile("debug/_log.txt", log.join("\n"));
console.log(log.join("\n"));
