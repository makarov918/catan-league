import { getRole } from "@/lib/admin";
import { supabase } from "@/lib/supabase";
import Acceso from "../../Acceso";
import { addMatch } from "./actions";

export default async function Partidas({
  searchParams,
}: {
  searchParams: Promise<{ mensaje?: string }>;
}) {
  const { mensaje } = await searchParams;
  const role = await getRole();
  const { data: players } = await supabase
    .from("players")
    .select("id, name")
    .eq("archived", false)
    .order("name");
  const today = new Date().toLocaleDateString("en-CA", { timeZone: "Europe/Berlin" });

  return (
    <main className="space-y-4 p-6">
      <h1 className="text-2xl font-bold">Registrar partida</h1>
      {mensaje && <p className="font-bold">{mensaje}</p>}
      <Acceso path="/admin/partidas" text="Si quieres registrar partidas, introduce el código." />

      {role && (
        <form action={addMatch} className="space-y-3">
          <input type="date" name="date" defaultValue={today} required />
          <p>Marca quién jugó y quién ganó:</p>
          {players?.map((p) => (
            <div key={p.id} className="flex gap-4">
              <label className="w-40">
                <input type="checkbox" name="players" value={p.id} /> {p.name}
              </label>
              <label>
                <input type="radio" name="winner" value={p.id} required /> Ganador
              </label>
            </div>
          ))}
          <button>Guardar partida</button>
        </form>
      )}
    </main>
  );
}