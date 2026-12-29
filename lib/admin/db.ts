import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";

/** Supabase as the signed-in person. The database itself checks that they are a debate admin. */
export async function supabase() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) throw new Error("SUPABASE_URL or SUPABASE_PUBLISHABLE_KEY is missing");
  const store = await cookies();
  return createServerClient(url, key, {
    cookies: {
      getAll: () => store.getAll(),
      setAll(items) {
        try {
          items.forEach(({ name, value, options }) => store.set(name, value, options));
        } catch {
          // Pages can't set cookies while rendering. proxy.ts refreshes the session for them.
        }
      },
    },
  });
}

export class DbError extends Error {}

export async function rpc<T>(name: string, args: Record<string, unknown> = {}): Promise<T> {
  const { data, error } = await (await supabase()).rpc(name, args);
  if (error) throw new DbError(error.message);
  return data as T;
}

/** Sends anyone who isn't a debate admin away. Call it in every admin page and route. */
export const requireAdmin = cache(async () => {
  const { data, error } = await (await supabase()).rpc("debate_is_admin");
  // 42501: the visitor isn't signed in, so the database refuses the question itself.
  if (error?.code === "42501" || error?.code === "PGRST301") redirect("/admin/login");
  if (error) throw new Error(`Admin check failed: ${error.message}`);
  if (!data) redirect("/admin/no-access");
});
