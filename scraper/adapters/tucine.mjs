// Generic adapter for any cinema page on tucine.app (set "tucine": "<page url>" in data/cinemas.json).
// Markup: article.show-block > h3 a (title) + .show-variant (label + button.time-chip[datetime]).
import * as cheerio from "cheerio";
import { get, dedupe } from "../lib.mjs";

const version = l => {
  const u = l.trim().toUpperCase();
  if (/^VOSE\b/.test(u)) return "VOSE";
  if (/^VOSC\b/.test(u)) return "VOSC";
  if (/CASTELLANO|ESPA[ÑN]OL/.test(u)) return "Castellano";
  if (/CATAL/.test(u)) return "Català";
  return l.trim() || undefined;
};

export function parse(html, cinema) {
  const $ = cheerio.load(html);
  const out = [];
  $("article.show-block").each((_, a) => {
    const title = $(a).find(".show-block__title").first().text().trim();
    if (!title) return;
    const chips = (root, v) => $(root).find("button.time-chip[datetime]").each((_, b) => {
      const dt = $(b).attr("datetime"); // local time with offset, e.g. 2026-11-28T11:30:00+01:00
      out.push({ title, date: dt.slice(0, 10), time: dt.slice(11, 16), version: v, url: cinema.tucine });
    });
    const variants = $(a).find(".show-variant");
    if (variants.length) variants.each((_, v) => chips(v, version($(v).find(".show-variant__label").text())));
    else chips(a);
  });
  return dedupe(out);
}
export default async cinema => parse(await get(cinema.tucine), cinema);
