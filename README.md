# CineBCN
Film screenings in Barcelona, with filters for passes and your Letterboxd watchlist.

## Adding a cinema's data
Each chain has a file in `scraper/adapters/`. Implement `scrape(cinema)` to return rows
`{title, year?, date:"YYYY-MM-DD", time:"HH:MM", version?, url?}`. Until one is implemented, that
cinema is skipped (previous data is kept if it ever worked). Test with `npm install && npm run scrape`.
Fill in `passes` in `data/cinemas.json` with the subscriptions that actually apply.
The site shows demo data while `data/screenings.json` is empty.
