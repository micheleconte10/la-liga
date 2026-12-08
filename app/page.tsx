import { getLeague, isResult, teamDisplay } from "@/lib/data";
import { Crest, MatchRow, NextMatchCard, SectionHead, SectionStrip, StandingsTable } from "@/components/ui";
import { REFRESH_SECONDS } from "@/lib/config";
import { PlayoffBracket } from "@/components/bracket";

export const revalidate = 300;

export default async function Home() {
  const data = await getLeague();
  const upcoming = data.matches.filter((m) => !isResult(m) && m.status !== "postponed" && (!m.dateKey || m.dateKey >= data.today));
  const results = data.matches.filter(isResult).reverse();
  const top = data.scorers.slice(0, 5);

  return (
    <>
      <section className="wrap hero">
        <div className="hero-copy">
          <div className="eyebrow red"><span className="spot" />SEASON 2026/27</div>
          <h1 className="display hero-title"><span className="nw">THE FIRST-YEAR</span><br />BATTLE<span className="red">GROUND.</span></h1>
          <p className="lede">
            Five sections. A double round-robin, then the top four go to the semi-finals and the Grand Final
            to crown the best section in the school.
          </p>
        </div>
        <NextMatchCard m={upcoming[0]} />
      </section>

      <div className="ticker" aria-hidden="true">
        <div className="ticker-track">{"LA LIGA — IESE MBA — ".repeat(12)}</div>
      </div>

      <section className="wrap two-col">
        <div className="col-main">
          <SectionHead title="THE TABLE" href="/table" cta="Full table" />
          <StandingsTable rows={data.standings} compact />
          <p className="note">Top four go to the semi-finals.</p>
        </div>
        <div className="col-side">
          <SectionHead title="LATEST" href="/fixtures" cta="All results" />
          <div className="stack">
            {results.slice(0, 3).map((m) => <MatchRow key={m.id} m={m} data={data} />)}
            {results.length === 0 && <p className="muted">No results yet.</p>}
          </div>
        </div>
      </section>

      <section className="band">
        <div className="wrap two-col">
          <div className="col-main">
            <SectionHead title="COMING UP" href="/fixtures" cta="Full schedule" />
            <div className="stack">
              {upcoming.slice(0, 4).map((m) => <MatchRow key={m.id} m={m} data={data} />)}
            </div>
          </div>
          <div className="col-side">
            <SectionHead title="PICHICHI" href="/scorers" cta="All scorers" />
            {top.length === 0 ? (
              <p className="muted">Scorers will appear here once goals are logged.</p>
            ) : (
              <ol className="mini-scorers">
                {top.map((s, i) => (
                  <li key={s.name}>
                    <span className="pos">{i + 1}</span>
                    <Crest team={s.team} size={32} />
                    <span className="nm">{s.name}<span className="tm">{teamDisplay(s.team)}</span></span>
                    <span className="g">{s.goals}</span>
                  </li>
                ))}
              </ol>
            )}
          </div>
        </div>
      </section>

      <PlayoffBracket data={data} />

      <SectionStrip />

      <section className="wrap rules">
        <h2 className="display">RULES OF LA LIGA</h2>
        <div className="rule-grid">
          <div className="rule"><div className="display red big">25′ × 2</div><p>Two 25-minute halves. Be on time: everyone is off the pitch at the end of the slot, no exceptions.</p></div>
          <div className="rule"><div className="display red big">8 v 8</div><p>Or 7 v 7 if both captains agree.</p></div>
          <div className="rule"><div className="display red big">QUEEN</div><p>Queen of the Pitch: at least one female player on the pitch at all times.</p></div>
          <div className="rule"><div className="display red big">MAX 2</div><p>Short of players? Call up at most two second-years who were in your section last year.</p></div>
          <div className="rule"><div className="display red big">REFS</div><p>The section on its bye week referees that round's matches.</p></div>
        </div>
        <p className="note">Data refreshes every {REFRESH_SECONDS / 60} minutes.</p>
      </section>
    </>
  );
}
