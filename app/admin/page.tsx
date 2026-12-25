import { getRole } from "@/lib/admin";
import { supabase } from "@/lib/supabase";
import Acceso from "../Acceso";
import { addPlayer, renamePlayer, toggleArchive } from "./actions";

export default async function Admin({
  searchParams,
}: {
  searchParams: Promise<{ mensaje?: string }>;
}) {
  const { mensaje } = await searchParams;
  const role = await getRole();
  const { data: players } = await supabase
    .from("players")
    .select("id, name, archived")
    .order("name");

  return (
    <main className="space-y-4 p-6">
      <h1 className="text-2xl font-bold">Jugadores</h1>
      {mensaje && <p className="font-bold">{mensaje}</p>}
      <Acceso path="/admin" text="Para añadirte, introduce el código de la liga." />

      {role && (
        <form action={addPlayer} className="flex flex-wrap gap-2">
          <input name="name" placeholder="Nuevo jugador" required maxLength={30} />
          <button>Añadir</button>
        </form>
      )}

      {players?.map((p) =>
        role === "admin" ? (
          <form key={p.id} action={renamePlayer} className="flex flex-wrap gap-2">
            <input type="hidden" name="id" value={p.id} />
            <input type="hidden" name="archived" value={String(p.archived)} />
            <input name="name" defaultValue={p.name} required maxLength={30} />
            <button>Guardar</button>
            <button formAction={toggleArchive}>{p.archived ? "Recuperar" : "Archivar"}</button>
          </form>
        ) : (
          !p.archived && <p key={p.id}>{p.name}</p>
        )
      )}
    </main>
  );
}