# La Liga · IESE MBA Barcelona

Website for the IESE MBA first-year 7-a-side section league.

## How it works
- All data lives in the La Liga Google Sheet (tabs: Teams, Players, Fixtures, Goals), published to the web as CSV.
- The site re-reads the Sheet every 5 minutes. Enter a result in the Sheet and the site updates on its own: no redeploy needed.
- Standings, goal difference and top scorers are calculated by the site. Never type them into the Sheet.

## Where things are
- `lib/config.ts`: Sheet CSV links, refresh interval, team crests and short codes
- `lib/data.ts`: reads the Sheet and calculates the table and scorers
- `components/ui.tsx`: logo, match cards, table
- `app/`: pages (home, fixtures, table, scorers)
- `public/crests/`: team crests

## Local preview (optional)
    npm install
    npm run dev
