import { promises as fs } from "fs";
import path from "path";
import { REFRESH_SECONDS, SHEET_CSV_URLS, TEAM_META, TIMEZONE } from "./config";

type Row = Record<string, string>;

export type Match = {
  id: string;
  round: number | null;
  stage: string; // League | Semi-Final | 3rd Place Playoff | Grand Final
  date: Date | null; // midday local, date only
  dateKey: string | null; // YYYY-MM-DD
  kickoff: string;
  end: string;
  venue: string;
  home: string;
  away: string;
  homeGoals: number | null;
  awayGoals: number | null;
  homePens: number | null;
  awayPens: number | null;
  status: string; // scheduled | played | postponed | forfeit
  referee: string;
  notes: string;
};

export type Goal = { matchId: string; scorer: string; teamFor: string; ownGoal: boolean };
export type Player = { name: string; team: string; nickname: string; shirt: string; position: string };

export type StandingRow = {
  team: string;
  p: number; w: number; d: number; l: number; gf: number; ga: number; gd: number; pts: number;
  form: ("W" | "D" | "L")[];
};

export type Scorer = { name: string; team: string; goals: number };

export type LeagueData = {
  matches: Match[];
  goals: Goal[];
  players: Player[];
  teams: string[];
  standings: StandingRow[];
  scorers: Scorer[];
  today: string;
};

/* ---------- CSV ---------- */

function parseCSV(text: string): Row[] {
  const rows: string[][] = [];
  let row: string[] = [], field = "", q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) {
      if (c === '"' && text[i + 1] === '"') { field += '"'; i++; }
      else if (c === '"') q = false;
      else field += c;
    } else if (c === '"') q = true;
    else if (c === ",") { row.push(field); field = ""; }
    else if (c === "\n" || c === "\r") {
      if (c === "\r" && text[i + 1] === "\n") i++;
      row.push(field); rows.push(row); row = []; field = "";
    } else field += c;
  }
  if (field !== "" || row.length) { row.push(field); rows.push(row); }
  const [header, ...body] = rows;
  if (!header) return [];
  const keys = header.map((h) => h.trim().toLowerCase());
  return body
    .filter((r) => r.some((v) => v.trim() !== ""))
    .map((r) => Object.fromEntries(keys.map((k, i) => [k, (r[i] ?? "").trim()])));
}

async function loadTables(): Promise<Row[][]> {
  // Local testing: DATA_DIR=./sample-data npm run dev
  if (process.env.DATA_DIR) {
    const dir = process.env.DATA_DIR;
    const files = (await fs.readdir(dir)).filter((f) => f.endsWith(".csv"));
    return Promise.all(files.map(async (f) => parseCSV(await fs.readFile(path.join(dir, f), "utf8"))));
  }
  return Promise.all(
    SHEET_CSV_URLS.map(async (url) => {
      const res = await fetch(url, { next: { revalidate: REFRESH_SECONDS } });
      if (!res.ok) throw new Error(`Sheet fetch failed (${res.status}) for ${url}`);
      return parseCSV(await res.text());
    })
  );
}

function pick(tables: Row[][], cols: string[]): Row[] {
  return tables.find((t) => t.length === 0 ? false : cols.every((c) => c in t[0])) ?? [];
}

/* ---------- field helpers ---------- */

const num = (v?: string) => {
  if (v === undefined || v === "") return null;
  const n = Number(v.replace(",", "."));
  return Number.isFinite(n) ? n : null;
};

function parseDate(v?: string): { date: Date; key: string } | null {
  if (!v) return null;
  let y: number, m: number, d: number;
  let mt = v.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
  if (mt) [y, m, d] = [+mt[1], +mt[2], +mt[3]];
  else if ((mt = v.match(/^(\d{1,2})[\/.\-](\d{1,2})[\/.\-](\d{2,4})/))) {
    // Sheet uses day/month/year
    [d, m, y] = [+mt[1], +mt[2], +mt[3]];
    if (y < 100) y += 2000;
  } else return null;
  const key = `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
  return { date: new Date(Date.UTC(y, m - 1, d, 12)), key };
}

const hhmm = (v?: string) => (v ? v.slice(0, 5) : "");

function todayKey(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: TIMEZONE, year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
}

/* ---------- main ---------- */

export async function getLeague(): Promise<LeagueData> {
  const tables = await loadTables();
  const fx = pick(tables, ["match_id", "home", "away"]);
  const gl = pick(tables, ["match_id", "scorer"]);
  const pl = pick(tables, ["display_name", "team"]);
  const tm = pick(tables, ["team", "logo_file"]);

  const matches: Match[] = fx.map((r) => {
    const dt = parseDate(r.date);
    return {
      id: r.match_id,
      round: num(r.round),
      stage: r.stage || "League",
      date: dt?.date ?? null,
      dateKey: dt?.key ?? null,
      kickoff: hhmm(r.kickoff),
      end: hhmm(r.end),
      venue: r.venue,
      home: r.home,
      away: r.away,
      homeGoals: num(r.home_goals),
      awayGoals: num(r.away_goals),
      homePens: num(r.home_pens),
      awayPens: num(r.away_pens),
      status: (r.status || "scheduled").toLowerCase(),
      referee: r.bye_referee,
      notes: r.notes,
    };
  });
  matches.sort((a, b) => {
    if (!a.dateKey) return 1;
    if (!b.dateKey) return -1;
    return (a.dateKey + a.kickoff).localeCompare(b.dateKey + b.kickoff) || a.id.localeCompare(b.id);
  });

  const goals: Goal[] = gl
    .filter((r) => r.match_id && r.scorer)
    .map((r) => ({ matchId: r.match_id, scorer: r.scorer, teamFor: r.team_for, ownGoal: /^y/i.test(r.own_goal || "") }));

  const players: Player[] = pl.map((r) => ({
    name: r.display_name, team: r.team, nickname: r.nickname, shirt: r.shirt_number, position: r.position,
  }));

  const teams = tm.length ? tm.map((r) => r.team).filter(Boolean) : Object.keys(TEAM_META);

  return {
    matches, goals, players, teams,
    standings: computeStandings(teams, matches),
    scorers: computeScorers(goals, players),
    today: todayKey(),
  };
}

export const isResult = (m: Match) =>
  (m.status === "played" || m.status === "forfeit") && m.homeGoals !== null && m.awayGoals !== null;

function computeStandings(teams: string[], matches: Match[]): StandingRow[] {
  const t = new Map<string, StandingRow>();
  for (const name of teams) t.set(name, { team: name, p: 0, w: 0, d: 0, l: 0, gf: 0, ga: 0, gd: 0, pts: 0, form: [] });
  for (const m of matches) {
    if (m.stage !== "League" || !isResult(m)) continue;
    const h = t.get(m.home), a = t.get(m.away);
    if (!h || !a) continue;
    const hg = m.homeGoals!, ag = m.awayGoals!;
    for (const [s, f, ag2] of [[h, hg, ag], [a, ag, hg]] as const) {
      s.p++; s.gf += f; s.ga += ag2;
      if (f > ag2) { s.w++; s.pts += 3; s.form.push("W"); }
      else if (f === ag2) { s.d++; s.pts += 1; s.form.push("D"); }
      else { s.l++; s.form.push("L"); }
    }
  }
  const rows = [...t.values()];
  rows.forEach((r) => { r.gd = r.gf - r.ga; r.form = r.form.slice(-5); });
  // Tiebreak: points → goal difference → goals scored → name
  return rows.sort((x, y) => y.pts - x.pts || y.gd - x.gd || y.gf - x.gf || x.team.localeCompare(y.team));
}

function computeScorers(goals: Goal[], players: Player[]): Scorer[] {
  const teamOf = new Map(players.map((p) => [p.name, p.team]));
  const c = new Map<string, Scorer>();
  for (const g of goals) {
    if (g.ownGoal) continue;
    const s = c.get(g.scorer) ?? { name: g.scorer, team: teamOf.get(g.scorer) ?? g.teamFor, goals: 0 };
    s.goals++;
    c.set(g.scorer, s);
  }
  return [...c.values()].sort((a, b) => b.goals - a.goals || a.name.localeCompare(b.name));
}

/* ---------- display ---------- */

export const teamDisplay = (name: string) => TEAM_META[name]?.display ?? name;
export const teamCode = (name: string) => TEAM_META[name]?.code ?? name.slice(0, 3).toUpperCase();

export function formatDate(m: Match, style: "long" | "short" = "long"): string {
  if (!m.date) return "Date TBC";
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "UTC",
    weekday: style === "long" ? "long" : "short",
    day: "numeric",
    month: style === "long" ? "long" : "short",
  }).format(m.date);
}

export function goalsFor(data: LeagueData, m: Match) {
  const g = data.goals.filter((x) => x.matchId === m.id);
  return {
    home: g.filter((x) => x.teamFor === m.home),
    away: g.filter((x) => x.teamFor === m.away),
  };
}
