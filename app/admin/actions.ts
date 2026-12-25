"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { adminDb, getRole, isAdmin, startSession } from "@/lib/admin";
import { readResult } from "@/lib/partida";

function back(message: string): never {
  redirect(`/admin?mensaje=${encodeURIComponent(message)}`);
}

async function requireAdmin() {
  if (!(await isAdmin())) back("Solo el administrador puede hacer eso.");
}

function readName(form: FormData) {
  const name = String(form.get("name")).trim();
  if (!name || name.length > 30) back("El nombre debe tener de 1 a 30 letras.");
  return name;
}

function result(error: { code: string } | null) {
  if (!error) back("Guardado.");
  back(error.code === "23505" ? "Ese nombre ya existe." : "No se pudo guardar.");
}

export async function login(form: FormData) {
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0] ?? "local";
  const db = adminDb();
  const { data: allowed, error } = await db.rpc("register_attempt", { p_ip: ip });
  if (error) back("No se pudo comprobar el acceso.");
  if (!allowed) back("Demasiados intentos. Espera 15 minutos.");
  if (!(await startSession(String(form.get("code"))))) back("Código incorrecto.");
  await db.from("login_attempts").delete().eq("ip", ip);
  back("Has entrado.");
}

export async function addPlayer(form: FormData) {
  if (!(await getRole())) back("Introduce el código de la liga.");
  const { error } = await adminDb().from("players").insert({ name: readName(form) });
  result(error);
}

export async function renamePlayer(form: FormData) {
  await requireAdmin();
  const { error } = await adminDb()
    .from("players")
    .update({ name: readName(form) })
    .eq("id", String(form.get("id")));
  result(error);
}

export async function toggleArchive(form: FormData) {
  await requireAdmin();
  const { error } = await adminDb()
    .from("players")
    .update({ archived: form.get("archived") !== "true" })
    .eq("id", String(form.get("id")));
  result(error);
}