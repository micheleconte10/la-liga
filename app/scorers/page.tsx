import type { Metadata } from "next";
import { getLeague, teamDisplay } from "@/lib/data";
import { Crest } from "@/components/ui";

export const revalidate = 300;
export const metadata: Metadata = { title: "Top Scorers" };

export default async function Scorers() {
  const data = await getLeague();
  return (
    <section className="wrap page">
      <h1 className="display page-title">TOP SCORERS</h1>
      {data.scorers.length === 0 ? (
        <div className="empty">
          <p className="display">THE PICHICHI RACE STARTS SOON.</p>
          <p className="muted">Goalscorers appear here as soon as they are logged in the league sheet.</p>
        </div>
      ) : (
        <div className="table-wrap">
          <table className="standings scorers">
            <thead><tr><th>#</th><th className="left">Player</th><th className="left">Section</th><th>Goals</th></tr></thead>
            <tbody>
              {data.scorers.map((s, i) => (
                <tr key={s.name} className={i === 0 ? "qual" : ""}>
                  <td className="pos">{i + 1}</td>
                  <td className="left strong">{s.name}</td>
                  <td className="left"><span className="team-cell"><Crest team={s.team} size={26} />{teamDisplay(s.team)}</span></td>
                  <td className="pts">{s.goals}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <p className="note">Own goals don&apos;t count towards a player&apos;s total.</p>
    </section>
  );
}
