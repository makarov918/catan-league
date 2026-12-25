import { isAdmin } from "@/lib/admin";
import { supabase } from "@/lib/supabase";
import Acceso from "../Acceso";
import Puestos from "../Puestos";
import { deleteMatch, editMatch } from "./actions";

export const dynamic = "force-dynamic";

export default async function Historial({
  searchParams,
}: {
  searchParams: Promise<{ mensaje?: string }>;
}) {
  const { mensaje } = await searchParams;
  const admin = await isAdmin();
  const { data: players } = await supabase.from("players").select("id, name").order("name");
  const { data: matches } = await supabase
    .from("matches")
    .select("id, played_at, match_participants(player_id, place)")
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
        const sorted = [...m.match_participants].sort((a, b) => (a.place ?? 9) - (b.place ?? 9));
        const ranked = sorted.every((x) => x.place);
        return (
          <article key={m.id}>
            <p className="font-bold">{m.played_at.split("-").reverse().join("/")}</p>
            <p>{sorted.map((x) => (x.place ? `${x.place}.º ` : "") + name(x.player_id)).join(" · ")}</p>
            {!ranked && <p>Sin puestos: no puntúa.</p>}

            {admin && (
              <>
                <details>
                  <summary>✏️ Editar</summary>
                  <form action={editMatch}>
                    <input type="hidden" name="id" value={m.id} />
                    <input type="date" name="date" defaultValue={m.played_at} required />
                    <Puestos key={sorted.map((x) => x.player_id + x.place).join()} players={players ?? []} selected={ranked ? sorted.map((x) => ({ id: x.player_id, place: x.place as number })) : []} />
                    <button>Guardar cambios</button>
                  </form>
                </details>
                <details>
                  <summary>🗑️ Borrar</summary>
                  <form action={deleteMatch}>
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