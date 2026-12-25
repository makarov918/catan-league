import { getRole } from "@/lib/admin";
import { login, logout } from "./acceso-actions";

export default async function Acceso({ path, text }: { path: string; text?: string }) {
  const role = await getRole();

  return (
    <div className="space-y-2">
      {role && (
        <form action={logout} className="flex items-center gap-3">
          <input type="hidden" name="path" value={path} />
          <span>Has entrado como <b>{role === "admin" ? "Administrador" : "Amigo"}</b></span>
          <button>Salir</button>
        </form>
      )}
      {!role && (
        <>
          {text && <p>{text}</p>}
          <form action={login} className="flex flex-wrap gap-2">
            <input type="hidden" name="path" value={path} />
            <input name="code" type="password" placeholder="Código o PIN" required />
            <button style={{ color: "#000", background: "#fff", border: "1px solid #000" }}>Entrar</button>          </form>
        </>
      )}
    </div>
  );
}