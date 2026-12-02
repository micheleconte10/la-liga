import type { Metadata } from "next";
import { getLeague, formatDate, type Match } from "@/lib/data";
import { MatchRow } from "@/components/ui";

export const revalidate = 300;
export const metadata: Metadata = { title: "Fixtures & Results" };

export default async function Fixtures() {
  const data = await getLeague();
  const groups = new Map<string, Match[]>();
  for (const m of data.matches) {
    const k = m.dateKey ?? "tbc";
    groups.set(k, [...(groups.get(k) ?? []), m]);
  }
  return (
    <section className="wrap page">
      <h1 className="display page-title">FIXTURES &amp; RESULTS</h1>
      <div className="day-list">
        {[...groups.entries()].map(([k, ms]) => (
          <div key={k} className={`day ${k !== "tbc" && k < data.today ? "past" : ""}`}>
            <h2 className="day-title">{k === "tbc" ? "Date to be confirmed" : formatDate(ms[0])}</h2>
            <div className="stack">{ms.map((m) => <MatchRow key={m.id} m={m} data={data} />)}</div>
          </div>
        ))}
      </div>
    </section>
  );
}
