"use server";

import { redirect } from "next/navigation";
import { adminDb, getRole } from "@/lib/admin";
import { readResult } from "@/lib/partida";

function back(message: string): never {
  redirect(`/admin/partidas?mensaje=${encodeURIComponent(message)}`);
}

export async function addMatch(form: FormData) {
  if (!(await getRole())) back("Introduce el código.");
  const result = readResult(form);
  if (!result) back("Revisa: jugadores distintos, un solo 1.º y puestos sin saltos.");

  const { error } = await adminDb().rpc("save_match_places", {
    p_date: String(form.get("date")),
    ...result,
  });
  back(error ? "No se pudo guardar la partida." : "¡Partida registrada!");
}