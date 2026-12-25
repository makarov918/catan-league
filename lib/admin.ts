import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { createClient } from "@supabase/supabase-js";

const COOKIE = "catan_admin";
export type Role = "admin" | "member";

function sign(value: string) {
  const { SUPABASE_SECRET_KEY, ADMIN_PIN, LEAGUE_CODE } = process.env;
  const key = `${SUPABASE_SECRET_KEY}|${ADMIN_PIN}|${LEAGUE_CODE}`;
  return createHmac("sha256", key).update(value).digest("hex");
}

function equal(a: string, b: string) {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

function matches(input: string, real?: string) {
  return !!real && real.length >= 8 && equal(input, real);
}

export async function getRole(): Promise<Role | null> {
  const value = (await cookies()).get(COOKIE)?.value;
  if (!value) return null;
  const [role, expires, signature = ""] = value.split(".");
  if (role !== "admin" && role !== "member") return null;
  if (!equal(signature, sign(`${role}.${expires}`))) return null;
  return Date.now() < Number(expires) ? role : null;
}

export async function isAdmin() {
  return (await getRole()) === "admin";
}

export async function startSession(input: string): Promise<Role | null> {
  let role: Role;
  if (matches(input, process.env.ADMIN_PIN)) role = "admin";
  else if (matches(input, process.env.LEAGUE_CODE)) role = "member";
  else return null;

  const seconds = role === "admin" ? 60 * 60 * 8 : 60 * 60 * 24 * 30;
  const data = `${role}.${Date.now() + seconds * 1000}`;
  (await cookies()).set(COOKIE, `${data}.${sign(data)}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    maxAge: seconds,
  });
  return role;
}

export function adminDb() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SECRET_KEY!
  );
}