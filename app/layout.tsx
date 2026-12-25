import type { Metadata } from "next";
import { Cinzel } from "next/font/google";
import Link from "next/link";
import "./globals.css";

const cinzel = Cinzel({ subsets: ["latin"], variable: "--font-cinzel" });

export const metadata: Metadata = {
  title: "CATAN LEAGUE",
  description: "Tus amigos. Tus rivales. Un solo campeón.",
};

const links = [
  { href: "/", text: "Clasificación" },
  { href: "/admin", text: "Jugadores" },
  { href: "/admin/partidas", text: "Registrar partida" },
  { href: "/historial", text: "Historial" },
];

// Emblema propio: siete casillas hexagonales
const tiles = [
  [42.7, 30, "#2f7d4a"], [77.3, 30, "#e5b93c"], [25.4, 60, "#b8552f"],
  [60, 60, "#f2d98a"], [94.6, 60, "#8fbf4d"], [42.7, 90, "#7d8590"], [77.3, 90, "#d9bd85"],
] as const;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className={cinzel.variable}>
      <body className="min-h-screen">
        <nav className="menu">
          {links.map((l) => (
            <Link key={l.href} href={l.href}>{l.text}</Link>
          ))}
        </nav>
        <header className="hero">
          <svg viewBox="0 0 120 120" className="emblem" aria-hidden="true">
            {tiles.map(([x, y, color]) => (
              <polygon
                key={color}
                points="0,-19 16.5,-9.5 16.5,9.5 0,19 -16.5,9.5 -16.5,-9.5"
                transform={`translate(${x} ${y})`}
                fill={color}
              />
            ))}
          </svg>
          <p className="title">CATAN LEAGUE</p>
          <p className="slogan">Tus amigos. Tus rivales. Un solo campeón.</p>
        </header>
        <div className="contenido">{children}</div>
      </body>
    </html>
  );
}