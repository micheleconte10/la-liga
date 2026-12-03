// The four "Publish to web" CSV links from the La Liga Google Sheet.
// Order doesn't matter: the site recognises each tab by its column headers.
// To swap the Sheet, replace these links (or set SHEET_CSV_URLS in Vercel,
// comma-separated).
const BASE =
  "https://docs.google.com/spreadsheets/d/e/2PACX-1vT2NgNXtLjdzqTd4ZvIcWd1JDMQAEeKKz0bGVm0f214i5kGft3BvgIFYNfjCcy5Mb082f9XV44UVr7p/pub";

export const SHEET_CSV_URLS: string[] = process.env.SHEET_CSV_URLS
  ? process.env.SHEET_CSV_URLS.split(",").map((s) => s.trim())
  : [48420309, 646390702, 1038042719, 638170683].map(
      (gid) => `${BASE}?gid=${gid}&single=true&output=csv`
    );

// How often (seconds) the site re-reads the Sheet.
export const REFRESH_SECONDS = 300;

export const TIMEZONE = "Europe/Madrid";

// Venue names as written in the Sheet → full name + Google Maps link.
export const VENUES: Record<string, { name: string; map: string }> = {
  "MUB Sports": { name: "MUB Sports Sagrat Cor Sarrià", map: "https://maps.app.goo.gl/u6KsjkLH8VNGGdE78" },
  "UB Sports": { name: "UB Sports", map: "https://maps.app.goo.gl/EXJRezAfH6mVfhWY9" },
};

// Crest file + short code per team name, as written in the Sheet.
export const TEAM_META: Record<string, { crest: string; code: string; display: string }> = {
  Barcelona: { crest: "/crests/barcelona.png", code: "BCN", display: "Barcelona" },
  Madrid: { crest: "/crests/madrid.png", code: "MAD", display: "Madrid" },
  Munich: { crest: "/crests/munich.png", code: "MUN", display: "Munich" },
  "New York": { crest: "/crests/new-york.png", code: "NYC", display: "New York" },
  "Sao Paulo": { crest: "/crests/sao-paulo.png", code: "SAO", display: "São Paulo" },
};
