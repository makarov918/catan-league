"use server";

import { redirect } from "next/navigation";
import { adminDb, getRole } from "@/lib/admin";

function back(message: string): never {
  redirect(`/admin/partidas?mensaje=${encodeURIComponent(message)}`);
}

export async function addMatch(form: FormData) {
  if (!(await getRole())) redirect("/admin");

  const date = String(form.get("date"));
  const players = form.getAll("players").map(String);
  const winner = String(form.get("winner"));

  if (players.length < 2 || players.length > 6) back("Elige entre 2 y 6 jugadores.");
  if (!players.includes(winner)) back("El ganador debe ser uno de los participantes.");

  const { error } = await adminDb().rpc("save_match", {
    p_date: date,
    p_players: players,
    p_winner: winner,
  });
  back(error ? "No se pudo guardar la partida." : "¡Partida registrada!");
}