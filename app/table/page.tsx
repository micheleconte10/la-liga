import type { Metadata } from "next";
import { getLeague } from "@/lib/data";
import { StandingsTable } from "@/components/ui";

export const revalidate = 300;
export const metadata: Metadata = { title: "Table" };

export default async function Table() {
  const data = await getLeague();
  return (
    <section className="wrap page">
      <h1 className="display page-title">THE TABLE</h1>
      <StandingsTable rows={data.standings} />
      <p className="note">
        3 points for a win, 1 for a draw. Ties are split by goal difference, then goals scored.
        The top four go to the semi-finals (1st v 4th, 2nd v 3rd).
      </p>
    </section>
  );
}
