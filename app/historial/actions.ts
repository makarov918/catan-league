"use server";

import { redirect } from "next/navigation";
import { adminDb, isAdmin } from "@/lib/admin";
import { readResult } from "@/lib/partida";

function back(message: string): never {
  redirect(`/historial?mensaje=${encodeURIComponent(message)}`);
}

export async function editMatch(form: FormData) {
  if (!(await isAdmin())) back("Solo el administrador puede editar.");
  const result = readResult(form);
  if (!result) back("Revisa: jugadores distintos, un solo 1.º y puestos sin saltos.");

  const { error } = await adminDb().rpc("save_match_places", {
    p_date: String(form.get("date")),
    p_id: String(form.get("id")),
    ...result,
  });
  back(error ? "No se pudo editar." : "Partida actualizada.");
}

export async function deleteMatch(form: FormData) {
  if (!(await isAdmin())) back("Solo el administrador puede borrar.");
  const { error } = await adminDb().from("matches").delete().eq("id", String(form.get("id")));
  back(error ? "No se pudo borrar." : "Partida borrada.");
}