"use server";

import { redirect } from "next/navigation";
import { adminDb, isAdmin } from "@/lib/admin";

function back(message: string): never {
  redirect(`/historial?mensaje=${encodeURIComponent(message)}`);
}

export async function editMatch(form: FormData) {
  if (!(await isAdmin())) back("Solo el administrador puede editar.");

  const players = form.getAll("players").map(String);
  const winner = String(form.get("winner"));
  if (players.length < 2 || players.length > 6) back("Elige entre 2 y 6 jugadores.");
  if (!players.includes(winner)) back("El ganador debe haber participado.");

  const { error } = await adminDb().rpc("save_match", {
    p_date: String(form.get("date")),
    p_players: players,
    p_winner: winner,
    p_id: String(form.get("id")),
  });
  back(error ? "No se pudo editar." : "Partida actualizada.");
}

export async function deleteMatch(form: FormData) {
  if (!(await isAdmin())) back("Solo el administrador puede borrar.");
  const { error } = await adminDb().from("matches").delete().eq("id", String(form.get("id")));
  back(error ? "No se pudo borrar." : "Partida borrada.");
}