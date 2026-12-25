import { createClient } from "@supabase/supabase-js";

// Conexión pública: solo puede LEER
export const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!
);