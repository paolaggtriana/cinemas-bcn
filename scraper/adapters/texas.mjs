// Espai Texas: month calendar. div.day#day_YYYY-MM-DD > a.event.pelicula (.event-title, .event-time).
import * as cheerio from "cheerio";
import { get, pad, dedupe } from "../lib.mjs";

export function parse(html) {
  const $ = cheerio.load(html);
  const out = [];
  $("div.day[id^='day_']").each((_, d) => {
    const date = $(d).attr("id").slice(4);
    $(d).find("a.event.pelicula").each((_, a) => {
      const title = $(a).find(".event-title").text().trim();
      const time = $(a).find(".event-time").text().match(/\d{1,2}:\d\d/)?.[0];
      if (!title || !time) return;
      const href = $(a).attr("href") || "";
      const v = href.match(/-(vose|vosc|vo)-\d{8}/i)?.[1]; // ticket URLs often carry the version
      out.push({ title, date, time: pad(time), version: v ? v.toUpperCase() : undefined, url: href });
    });
  });
  return dedupe(out);
}
export default async cinema => parse(await get("https://espaitexas.cat/cartellera-cinema/"), cinema);
