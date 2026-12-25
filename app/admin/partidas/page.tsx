import { getRole } from "@/lib/admin";
import { supabase } from "@/lib/supabase";
import Acceso from "../../Acceso";
import Puestos from "../../Puestos";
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
    const { count } = await supabase
    .from("matches")
    .select("*", { count: "exact", head: true });
  const today = new Date().toLocaleDateString("en-CA", { timeZone: "Europe/Berlin" });

  return (
    <main>
      <h1 className="text-2xl font-bold">Registrar partida</h1>
      {mensaje && <p className="font-bold">{mensaje}</p>}
      <Acceso path="/admin/partidas" text="Si quieres registrar partidas, introduce el código." />

      {role && (
        <form action={addMatch}>
          <input type="date" name="date" defaultValue={today} required />
          <p>Elige a los jugadores y su puesto:</p>
          <Puestos key={count} players={players ?? []} />
          <button>Guardar partida</button>
        </form>
      )}
    </main>
  );
}