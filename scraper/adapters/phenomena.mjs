// Adapter for "phenomena". Receives one cinema object from data/cinemas.json.
// Must return an array of { title, year?, date: "YYYY-MM-DD", time: "HH:MM", version?: "VOSE"|"VOSC"|"Dubbed", url? }.
// TODO: inspect the cinema's listing page or JSON API and implement.
export default async function scrape(cinema) {
  throw new Error("adapter not implemented yet for " + cinema.name);
}
