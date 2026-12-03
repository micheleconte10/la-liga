import Link from "next/link";
import { TEAM_META, VENUES } from "@/lib/config";
import {
  formatDate, goalsFor, isResult, teamCode, teamDisplay,
  type LeagueData, type Match, type StandingRow,
} from "@/lib/data";

/* ---------- Brand marks (from Brand Guidelines v1) ---------- */

export function Mark({ size = 40, spot = "var(--red)" }: { size?: number; spot?: string }) {
  return (
    <svg viewBox="0 0 200 280" width={(size * 200) / 280} height={size} aria-hidden="true">
      <g fill="currentColor">
        <path d="M0 56H36V244H150V280H0Z" />
        <path d="M200 224H164V36H50V0H200Z" />
        <rect x="58" y="136" width="84" height="8" />
      </g>
      <circle cx="100" cy="140" r="24" fill={spot} />
    </svg>
  );
}

export function Lockup({ width = 170 }: { width?: number }) {
  return (
    <svg viewBox="0 0 720 280" width={width} height={(width * 280) / 720} role="img" aria-label="La Liga — IESE MBA Barcelona">
      <g fill="currentColor">
        <path d="M0 56H36V244H150V280H0Z" />
        <path d="M200 224H164V36H50V0H200Z" />
        <rect x="58" y="136" width="84" height="8" />
      </g>
      <circle cx="100" cy="140" r="24" fill="var(--red)" />
      <text x="240" y="182" textLength="480" className="lk-big" fill="currentColor">LA LIGA</text>
      <text x="242" y="276" textLength="476" className="lk-small" fill="var(--red)">IESE MBA · BARCELONA</text>
    </svg>
  );
}

/* ---------- Teams ---------- */

export function Crest({ team, size = 36 }: { team: string; size?: number }) {
  const meta = TEAM_META[team];
  if (!meta) {
    return <span className="crest crest-empty" style={{ width: size, height: size }} aria-hidden="true">?</span>;
  }
  // eslint-disable-next-line @next/next/no-img-element
  return <img className="crest" src={meta.crest} alt="" width={size} height={size} />;
}

/* ---------- Matches ---------- */

export function Venue({ v }: { v: string }) {
  const venue = VENUES[v];
  if (!venue) return <>{v}</>;
  return (
    <a className="venue-link" href={venue.map} target="_blank" rel="noopener noreferrer">
      <svg viewBox="0 0 24 24" width="12" height="12" aria-hidden="true"><path d="M12 22s7-6.2 7-12a7 7 0 1 0-14 0c0 5.8 7 12 7 12Z" fill="none" stroke="currentColor" strokeWidth="2.4"/><circle cx="12" cy="10" r="2.6" fill="currentColor"/></svg>
      {venue.name}
      <span className="sr-only"> (opens Google Maps)</span>
    </a>
  );
}

/* ---------- Section strip (footer) ---------- */

export function SectionStrip() {
  return (
    <section className="strip" aria-label="The five sections">
      <div className="wrap strip-inner">
        <div className="strip-label">THE SECTIONS</div>
        <ul className="strip-list">
          {Object.entries(TEAM_META).map(([name, t]) => (
            // Becomes a <Link> to /teams/[slug] once team pages exist.
            <li key={name} className="strip-team">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={t.crest} alt={`${t.display} crest`} width={72} height={72} className="crest" />
              <span className="strip-code">{t.code}</span>
              <span className="strip-name">{t.display}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function MatchRow({ m, data }: { m: Match; data: LeagueData }) {
  const done = isResult(m);
  const g = done ? goalsFor(data, m) : null;
  const hWin = done && (m.homeGoals! > m.awayGoals! || (m.homeGoals === m.awayGoals && (m.homePens ?? 0) > (m.awayPens ?? 0)));
  const aWin = done && (m.awayGoals! > m.homeGoals! || (m.homeGoals === m.awayGoals && (m.awayPens ?? 0) > (m.homePens ?? 0)));
  return (
    <article className="match">
      <div className="match-meta">
        <span className="stage">{m.stage === "League" ? `Round ${m.round ?? ""}` : m.stage}</span>
        <span>{formatDate(m, "short")}{m.kickoff && ` · ${m.kickoff}`}</span>
        {m.venue && <span className="muted"><Venue v={m.venue} /></span>}
      </div>
      <div className="match-body">
        <div className={`side home ${aWin ? "lost" : ""}`}>
          <span className="tname">{teamDisplay(m.home)}</span><span className="tcode">{teamCode(m.home)}</span>
          <Crest team={m.home} />
        </div>
        <div className="score">
          {done ? (
            <>
              <span>{m.homeGoals}</span><span className="dash">–</span><span>{m.awayGoals}</span>
            </>
          ) : m.status === "postponed" ? (
            <span className="small">PPD</span>
          ) : (
            <span className="vs">V</span>
          )}
        </div>
        <div className={`side away ${hWin ? "lost" : ""}`}>
          <Crest team={m.away} />
          <span className="tname">{teamDisplay(m.away)}</span><span className="tcode">{teamCode(m.away)}</span>
        </div>
      </div>
      {done && m.homePens !== null && m.awayPens !== null && (
        <div className="pens">{m.homePens}–{m.awayPens} on penalties</div>
      )}
      {g && (g.home.length > 0 || g.away.length > 0) && (
        <div className="scorers-line">
          <span>{g.home.map((x, i) => <span key={i}>{x.scorer}{x.ownGoal ? " (OG)" : ""}</span>)}</span>
          <span className="ball" aria-hidden="true" />
          <span>{g.away.map((x, i) => <span key={i}>{x.scorer}{x.ownGoal ? " (OG)" : ""}</span>)}</span>
        </div>
      )}
      {m.status === "forfeit" && <div className="pens">Forfeit</div>}
    </article>
  );
}

export function NextMatchCard({ m }: { m: Match | undefined }) {
  if (!m) {
    return (
      <div className="next-card">
        <div className="eyebrow muted">NEXT MATCH</div>
        <div className="next-teams"><span className="display">SEASON COMPLETE</span></div>
      </div>
    );
  }
  return (
    <div className="next-card">
      <div className="eyebrow muted">NEXT MATCH · {m.stage === "League" ? `ROUND ${m.round}` : m.stage.toUpperCase()}</div>
      <div className="next-teams">
        <div className="next-team"><Crest team={m.home} size={88} /><span>{teamDisplay(m.home)}</span></div>
        <div className="display red next-vs">VS</div>
        <div className="next-team"><Crest team={m.away} size={88} /><span>{teamDisplay(m.away)}</span></div>
      </div>
      <div className="next-info">
        {formatDate(m)} · {m.kickoff}{m.end && `–${m.end}`}
        <br />
        <Venue v={m.venue} />
        {m.referee && <><br /><span className="muted">Referees: {teamDisplay(m.referee)}</span></>}
      </div>
    </div>
  );
}

/* ---------- Table ---------- */

export function StandingsTable({ rows, compact = false }: { rows: StandingRow[]; compact?: boolean }) {
  return (
    <div className="table-wrap">
      <table className={`standings ${compact ? "" : "full"}`}>
        <thead>
          <tr>
            <th>#</th><th className="left">Section</th><th>P</th>
            {!compact && <><th>W</th><th>D</th><th>L</th><th>GF</th><th>GA</th></>}
            <th>GD</th><th>Pts</th>
            {!compact && <th className="form-h">Form</th>}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={r.team} className={i < 4 ? "qual" : "out"}>
              <td className="pos">{i + 1}</td>
              <td className="left">
                <span className="team-cell"><Crest team={r.team} size={30} />{teamDisplay(r.team)}</span>
              </td>
              <td>{r.p}</td>
              {!compact && <><td>{r.w}</td><td>{r.d}</td><td>{r.l}</td><td>{r.gf}</td><td>{r.ga}</td></>}
              <td>{r.gd > 0 ? `+${r.gd}` : r.gd}</td>
              <td className="pts">{r.pts}</td>
              {!compact && (
                <td className="form">
                  {r.form.map((f, j) => <span key={j} className={`f f-${f}`}>{f}</span>)}
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function SectionHead({ title, href, cta }: { title: string; href?: string; cta?: string }) {
  return (
    <div className="section-head">
      <h2 className="display">{title}</h2>
      {href && <Link href={href} className="cta-link">{cta} →</Link>}
    </div>
  );
}

export { teamCode };
