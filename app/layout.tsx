import type { Metadata } from "next";
import Link from "next/link";
import "@fontsource/big-shoulders/latin-700.css";
import "@fontsource/big-shoulders/latin-900.css";
import "@fontsource/inter/latin-400.css";
import "@fontsource/inter/latin-600.css";
import "@fontsource/inter/latin-800.css";
import { Lockup, Mark, SectionStrip } from "@/components/ui";
import "./globals.css";


export const metadata: Metadata = {
  title: { default: "La Liga · IESE MBA Barcelona", template: "%s · La Liga IESE MBA" },
  description: "The IESE MBA first-year 7-a-side section league: fixtures, results, table and top scorers.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <div className="bars" aria-hidden="true" />
        <header className="site-header">
          <div className="wrap header-inner">
            <Link href="/" className="home-link" aria-label="La Liga home"><Lockup width={160} /></Link>
            <nav className="nav">
              <Link href="/fixtures">Fixtures</Link>
              <Link href="/table">Table</Link>
              <Link href="/scorers">Scorers</Link>
            </nav>
          </div>
        </header>
        <main>{children}</main>
        <SectionStrip />
        <footer className="site-footer">
          <div className="wrap footer-inner">
            <Mark size={42} />
            <p>Student-run league of the IESE MBA, Barcelona. Not affiliated with LaLiga.</p>
          </div>
        </footer>
      </body>
    </html>
  );
}
