"use server";

import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { adminDb, startSession } from "@/lib/admin";

function readPath(form: FormData) {
  const path = String(form.get("path"));
  return ["/admin", "/admin/partidas", "/historial"].includes(path) ? path : "/";
}

export async function login(form: FormData) {
  const path = readPath(form);
  const back = (m: string): never => redirect(`${path}?mensaje=${encodeURIComponent(m)}`);
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0] ?? "local";
  const db = adminDb();

  const { data: allowed, error } = await db.rpc("register_attempt", { p_ip: ip });
  if (error) back("No se pudo comprobar el acceso.");
  if (!allowed) back("Demasiados intentos. Espera 15 minutos.");
  if (!(await startSession(String(form.get("code"))))) back("Código incorrecto.");

  await db.from("login_attempts").delete().eq("ip", ip);
  back("Has entrado.");
}

export async function logout(form: FormData) {
  (await cookies()).delete("catan_admin");
  redirect(readPath(form));
}