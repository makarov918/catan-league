import { getRanking, type Stats } from "@/lib/stats";

export const dynamic = "force-dynamic";

const percent = (n: number) => n.toLocaleString("es-ES", { maximumFractionDigits: 2 }) + "%";

const podium = [
  { medal: "🥇", style: "first sm:order-2 sm:py-10" },
  { medal: "🥈", style: "second sm:order-1" },
  { medal: "🥉", style: "third sm:order-3" },
];

const num = (n: number) => n.toLocaleString("es-ES", { maximumFractionDigits: 2 });
const date = (d: string) => d.split("-").reverse().join("/");

function Table({ players }: { players: Stats[] }) {
  if (!players.length) return <p>Todavía no hay nadie aquí.</p>;
  return (
    <div className="overflow-x-auto">
      <table>
        <thead>
          <tr>
            {["#", "Jugador", "Media", "PJ", "Victorias", "% Vic.", "Rivales"].map((t) => (
              <th key={t}>{t}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {players.map((p, i) => (
            <tr key={p.id}>
              <td>{i + 1}</td>
              <td className="font-bold">{p.name}</td>
              <td className="font-bold">{num(p.average)}</td>
              <td>{p.games}</td>
              <td>{p.wins}</td>
              <td>{percent(p.winRate)}</td>
              <td>{p.games ? num(p.difficulty) : "-"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default async function Home() {
  const { min, start, end, official, provisional, byWinRate } = await getRanking();
  const last = new Date(new Date(end).getTime() - 86400000).toISOString().slice(0, 10);

  return (
    <main>
      <section>
        {official.slice(0, 3).map((p, i) => (
          <div key={p.id} className={`podium ${podium[i].style}`}>
            <p className="text-4xl">{podium[i].medal}</p>
            <p className="text-xl font-bold">{p.name}</p>
            <p>{num(p.average)} pts/partida</p>
          </div>
        ))}
      </section>

      <p>Torneo: {date(start)} – {date(last)} · 10 / 6 / 3 / 1 puntos</p>

      <section>
        <h2 className="font-bold">Ranking oficial</h2>
        <Table players={official} />
      </section>
      <section>
        <h2 className="font-bold">Clasificación provisional</h2>
        <p>Menos de {min} partidas.</p>
        <Table players={provisional} />
      </section>
      <section>
        <h2 className="font-bold">Ranking de % de victorias</h2>
        <Table players={byWinRate} />
      </section>
      <section>
        <h2 className="font-bold">Rivales enfrentados</h2>
        {byWinRate.map((p) => (
          <p key={p.id}><b>{p.name}:</b> {p.rivals}</p>
        ))}
      </section>
    </main>
  );
}
