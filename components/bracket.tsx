import { TEAM_META } from "@/lib/config";
import { formatDate, isResult, teamCode, type LeagueData, type Match } from "@/lib/data";
import { Venue } from "@/components/ui";

/* Resolve a knockout slot ("1st Place", "Winner SF 1", or a real team name). */
type Slot =
  | { kind: "team"; team: string }
  | { kind: "tbd"; label: string; hint: string; projected?: string };

const ORD = ["1ST", "2ND", "3RD", "4TH"];

function winnerLoser(m: Match | undefined): { w: string; l: string } | null {
  if (!m || !isResult(m)) return null;
  const h = m.homeGoals!, a = m.awayGoals!;
  const hp = m.homePens ?? 0, ap = m.awayPens ?? 0;
  const homeWins = h > a || (h === a && hp > ap);
  const awayWins = a > h || (h === a && ap > hp);
  if (!homeWins && !awayWins) return null;
  return homeWins ? { w: m.home, l: m.away } : { w: m.away, l: m.home };
}

function resolve(raw: string, data: LeagueData, semis: Match[]): Slot {
  if (TEAM_META[raw]) return { kind: "team", team: raw };
  const seed = raw.match(/^(\d)\s*(st|nd|rd|th)?\s*place/i);
  if (seed) {
    const n = +seed[1];
    const anyPlayed = data.standings.some((r) => r.p > 0);
    return {
      kind: "tbd",
      label: ORD[n - 1] ?? `${n}TH`,
      hint: "in the table",
      projected: anyPlayed ? data.standings[n - 1]?.team : undefined,
    };
  }
  const sf = raw.match(/^(winner|loser)\s*sf\s*(\d)/i);
  if (sf) {
    const wl = winnerLoser(semis[+sf[2] - 1]);
    if (wl) return { kind: "team", team: /^w/i.test(sf[1]) ? wl.w : wl.l };
    return { kind: "tbd", label: `SF${sf[2]}`, hint: /^w/i.test(sf[1]) ? "winner" : "loser" };
  }
  return { kind: "tbd", label: "TBD", hint: raw };
}

function Side({ slot, align }: { slot: Slot; align: "left" | "right" }) {
  if (slot.kind === "team") {
    const meta = TEAM_META[slot.team];
    if (!meta) return <div className={`bk-side tbd ${align}`}><span className="bk-seed">{slot.team}</span></div>;
    return (
      <div className={`bk-side ${align}`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={meta.crest} alt={meta.display} width={52} height={52} className="crest" />
        <span className="bk-code">{teamCode(slot.team)}</span>
      </div>
    );
  }
  return (
    <div className={`bk-side tbd ${align}`}>
      <span className="bk-seed">{slot.label}</span>
      <span className="bk-hint">
        {slot.projected ? <>now: <b>{teamCode(slot.projected)}</b></> : slot.hint}
      </span>
    </div>
  );
}

function Tie({ m, data, semis, title }: { m?: Match; data: LeagueData; semis: Match[]; title: string }) {
  if (!m) return null;
  const home = resolve(m.home, data, semis);
  const away = resolve(m.away, data, semis);
  const done = isResult(m);
  const wl = winnerLoser(m);
  return (
    <div className="bk-tie">
      <div className="bk-tie-title">{title}</div>
      <div className={`bk-card ${done ? "done" : ""}`}>
        <div className={wl && wl.l === m.home ? "bk-dim" : ""}><Side slot={home} align="left" /></div>
        <div className="bk-score">
          {done ? (
            <>
              {m.homePens !== null && <sup>{m.homePens}</sup>}
              <span>{m.homeGoals}</span><i>-</i><span>{m.awayGoals}</span>
              {m.awayPens !== null && <sup>{m.awayPens}</sup>}
            </>
          ) : (
            <span className="bk-v">V</span>
          )}
        </div>
        <div className={wl && wl.l === m.away ? "bk-dim" : ""}><Side slot={away} align="right" /></div>
      </div>
    </div>
  );
}

function Trophy() {
  return (
    <svg viewBox="0 0 400 560" width="92" height="129" role="img" aria-label="La Liga trophy">
      <path d="M80 100Q20 100 30 170Q40 230 110 240" fill="none" stroke="#BDBDBD" strokeWidth="18" />
      <path d="M320 100Q380 100 370 170Q360 230 290 240" fill="none" stroke="#BDBDBD" strokeWidth="18" />
      <path d="M80 60H320V150Q320 300 200 320Q80 300 80 150Z" fill="#D9D9D9" />
      <rect x="70" y="46" width="260" height="22" fill="#EDEDED" />
      <rect x="185" y="316" width="30" height="82" fill="#BDBDBD" />
      <rect x="130" y="396" width="140" height="22" fill="#D9D9D9" />
      <rect x="100" y="418" width="200" height="132" fill="#1a1a1a" />
      <rect x="100" y="418" width="200" height="8" fill="#FC0100" />
      <g transform="translate(170 110) scale(0.3)">
        <g fill="#2A2A2A">
          <path d="M0 56H36V244H150V280H0Z" /><path d="M200 224H164V36H50V0H200Z" /><rect x="58" y="136" width="84" height="8" />
        </g>
        <circle cx="100" cy="140" r="24" fill="#FC0100" />
      </g>
    </svg>
  );
}

export function PlayoffBracket({ data }: { data: LeagueData }) {
  const semis = data.matches.filter((m) => m.stage.toLowerCase().startsWith("semi"));
  const final = data.matches.find((m) => m.stage.toLowerCase().includes("final") && !m.stage.toLowerCase().startsWith("semi"));
  const third = data.matches.find((m) => m.stage.toLowerCase().includes("3rd"));
  const leagueLeft = data.matches.filter((m) => m.stage === "League" && !isResult(m));
  const lastLeague = data.matches.filter((m) => m.stage === "League").at(-1);
  const finalWinner = winnerLoser(final)?.w;
  const champSlot = finalWinner ? resolve(finalWinner, data, semis) : null;
  const champ = champSlot?.kind === "team" ? champSlot.team : undefined;

  const sfDate = semis[0];
  const pill = (m?: Match) =>
    !m ? "Date TBC" : !m.date ? "Date TBC" : `${formatDate(m)}${m.kickoff ? ` · ${m.kickoff}` : ""}`;

  return (
    <section className="playoffs">
      <div className="wrap">
        <div className="section-head">
          <h2 className="display">THE PLAYOFFS</h2>
        </div>
        <p className="po-lede">
          After the double round-robin, the top four sections go to the semi-finals: 1st plays 4th, 2nd plays 3rd.
          {leagueLeft.length > 0 && lastLeague && (
            <> Match-ups become official after the last league round on {formatDate(lastLeague, "long")}. Until then, <b>NOW</b> shows who holds each place in today&apos;s table.</>
          )}
        </p>

        <div className="bk">
          <div className="bk-col bk-semis">
            <div className="bk-head">Semi-Finals</div>
            <div className="bk-pair">
              <Tie m={semis[0]} data={data} semis={semis} title="SF1" />
              <Tie m={semis[1]} data={data} semis={semis} title="SF2" />
              <span className="bk-conn" aria-hidden="true" />
            </div>
            <div className="bk-pill">
              {pill(sfDate)}
              {sfDate?.venue && <span className="bk-pill-venue"><Venue v={sfDate.venue} /></span>}
            </div>
          </div>

          <div className="bk-col bk-final">
            <div className="bk-head">Grand Final</div>
            <div className="bk-final-slot">
              <Tie m={final} data={data} semis={semis} title="FINAL" />
              <span className="bk-line" aria-hidden="true" />
            </div>
            <div className="bk-pill">{pill(final)}</div>
            {third && (
              <div className="bk-third">
                <Tie m={third} data={data} semis={semis} title="3RD PLACE PLAYOFF" />
              </div>
            )}
          </div>

          <div className="bk-col bk-champ">
            <div className="bk-head">Champions</div>
            <div className="bk-champ-slot">
              <Trophy />
              {champ ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={TEAM_META[champ].crest} alt={`${TEAM_META[champ].display}, champions`} width={64} height={64} className="crest bk-champ-crest" />
              ) : (
                <span className="bk-champ-q">?</span>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
