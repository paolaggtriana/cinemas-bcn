// Filmoteca de Catalunya: weekly agenda page. Day blocks have only the day number ("Dissabte 28"),
// so the month is inferred as the next date (from yesterday on) with that day number.
import * as cheerio from "cheerio";
import { get, todayMadrid, addDays, pad, dedupe } from "../lib.mjs";

const BASE = "https://www.filmoteca.cat";
export function parse(html, cinema, today = todayMadrid()) {
  const $ = cheerio.load(html);
  const out = [];
  $(".block-day").each((_, d) => {
    const n = parseInt($(d).find("h2").first().text().match(/\d+/)?.[0], 10);
    let date = null;
    for (let i = -1; i < 45 && !date; i++) { const c = addDays(today, i); if (+c.slice(8) === n) date = c; }
    if (!date) return;
    $(d).find(".card").each((_, c) => {
      const time = $(c).find(".hour").first().text().match(/\d{1,2}:\d\d/)?.[0];
      const t = $(c).find(".titl a").first();
      const title = t.text().trim();
      if (!time || !title) return;
      const year = $(c).find(".more-info .description").text().match(/,\s*(\d{4})\b/)?.[1];
      out.push({ title, year: year ? +year : undefined, date, time: pad(time), url: new URL(t.attr("href") || "", BASE).href });
    });
  });
  return dedupe(out);
}
export default async cinema => parse(await get("https://www.filmoteca.cat/web/ca/view-agenda-setmanal"), cinema);
