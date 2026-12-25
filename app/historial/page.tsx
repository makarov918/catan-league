import Acceso from "../Acceso";
import { isAdmin } from "@/lib/admin";
import { supabase } from "@/lib/supabase";
import { deleteMatch, editMatch } from "./actions";

export const dynamic = "force-dynamic";

export default async function Historial({
  searchParams,
}: {
  searchParams: Promise<{ mensaje?: string }>;
}) {
  const { mensaje } = await searchParams;
  const admin = await isAdmin();
  const { data: players } = await supabase.from("players").select("id, name, archived").order("name");
  const { data: matches } = await supabase
    .from("matches")
    .select("id, played_at, match_participants(player_id, is_winner)")
    .order("played_at", { ascending: false })
    .order("created_at", { ascending: false })
    .limit(100);
  const name = (id: string) => players?.find((p) => p.id === id)?.name;

  return (
    <main className="space-y-4 p-4">
      <h1 className="text-2xl font-bold">Historial de partidas</h1>
      {mensaje && <p className="font-bold">{mensaje}</p>}
      <Acceso path="/historial" text="Para editar o borrar, introduce el PIN de administrador." />

      {matches?.map((m) => {
        const ids = m.match_participants.map((x) => x.player_id);
        const winner = m.match_participants.find((x) => x.is_winner)?.player_id;
        return (
          <article key={m.id} className="rounded-lg border border-oro p-3">
            <p className="font-bold">{m.played_at.split("-").reverse().join("/")} · 🏆 {name(winner)}</p>
            <p>Jugaron: {ids.map(name).join(", ")}</p>

            {admin && (
              <>
                <details className="mt-2">
                  <summary>✏️ Editar</summary>
                  <form action={editMatch} className="space-y-2 py-2">
                    <input type="hidden" name="id" value={m.id} />
                    <input type="date" name="date" defaultValue={m.played_at} required />
                    {players?.filter((p) => !p.archived || ids.includes(p.id)).map((p) => (
                      <div key={p.id} className="flex gap-4">
                        <label className="w-40">
                          <input type="checkbox" name="players" value={p.id} defaultChecked={ids.includes(p.id)} /> {p.name}
                        </label>
                        <label>
                          <input type="radio" name="winner" value={p.id} defaultChecked={p.id === winner} required /> Ganador
                        </label>
                      </div>
                    ))}
                    <button>Guardar cambios</button>
                  </form>
                </details>
                <details>
                  <summary>🗑️ Borrar</summary>
                  <form action={deleteMatch} className="py-2">
                    <input type="hidden" name="id" value={m.id} />
                    <button>Sí, borrar esta partida</button>
                  </form>
                </details>
              </>
            )}
          </article>
        );
      })}
    </main>
  );
}