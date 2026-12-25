import { getRanking, type Stats } from "@/lib/stats";

export const dynamic = "force-dynamic";

const percent = (n: number) => n.toLocaleString("es-ES", { maximumFractionDigits: 2 }) + "%";

const podium = [
  { medal: "🥇", style: "first sm:order-2 sm:py-10" },
  { medal: "🥈", style: "second sm:order-1" },
  { medal: "🥉", style: "third sm:order-3" },
];

function Table({ players }: { players: Stats[] }) {
  if (!players.length) return <p>Todavía no hay nadie aquí.</p>;
  return (
    <table className="w-full text-left">
      <thead className="bg-bosque text-pergamino">
        <tr>
          {["#", "Jugador", "Partidas", "Victorias", "Win Rate"].map((t) => (
            <th key={t} className="p-2 text-sm">{t}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {players.map((p, i) => (
          <tr key={p.id} className="border-b border-bosque/20">
            <td className="p-2">{i + 1}</td>
            <td className="p-2 font-bold">{p.name}</td>
            <td className="p-2">{p.games}</td>
            <td className="p-2">{p.wins}</td>
            <td className="p-2">{percent(p.winRate)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export default async function Home() {
  const { min, official, provisional } = await getRanking();

  return (
    <main className="space-y-8 p-4">
      <section className="grid items-end gap-3 sm:grid-cols-3">
        {official.slice(0, 3).map((p, i) => (
          <div key={p.id} className={`podium ${podium[i].style}`}>            <p className="text-4xl">{podium[i].medal}</p>
            <p className="text-xl font-bold">{p.name}</p>
            <p>{percent(p.winRate)}</p>
          </div>
        ))}
      </section>

      <section>
        <h2 className="mb-2 text-2xl font-bold">Ranking oficial</h2>
        <Table players={official} />
      </section>

      <section>
        <h2 className="mb-2 text-2xl font-bold">Clasificación provisional</h2>
        <p className="mb-2 text-sm">Menos de {min} partidas.</p>
        <Table players={provisional} />
      </section>
    </main>
  );
}