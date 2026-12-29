import "server-only";

/** What the registration forms share: saving to Supabase and passing a copy to a Google Form. */
export type RegisterResult = "sent" | "invalid" | "failed";

const timeout = () => AbortSignal.timeout(12_000);

/** Reads one trimmed text answer. */
export const answer = (data: FormData, name: string) => {
  const value = data.get(name);
  return typeof value === "string" ? value.trim() : "";
};

export const isEmail = (value: string) => /^\S+@\S+\.\S+$/.test(value);

export async function saveToSupabase(table: string, row: Record<string, string | boolean | null>) {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) throw new Error("SUPABASE_URL or SUPABASE_PUBLISHABLE_KEY is missing");
  const response = await fetch(`${url}/rest/v1/${table}`, {
    method: "POST",
    headers: { apikey: key, "Content-Type": "application/json", Prefer: "return=minimal" },
    body: JSON.stringify(row),
    cache: "no-store",
    signal: timeout(),
  });
  if (!response.ok) throw new Error(`status ${response.status}`);
}

export async function sendToGoogleForm(formUrl: string, pages: number, answers: URLSearchParams) {
  const body = new URLSearchParams(answers);
  body.set("fvv", "1");
  body.set("pageHistory", Array.from({ length: pages }, (_, i) => i).join(","));
  const response = await fetch(formUrl.replace(/viewform$/, "formResponse"), { method: "POST", body, cache: "no-store", signal: timeout() });
  if (!response.ok) throw new Error(`status ${response.status}`);
  // Google redirects when the form is closed or needs a sign-in, and shows the form again when it rejects an answer.
  if (!response.url.includes("formResponse")) throw new Error("the form is closed or not public");
  if ((await response.text()).includes('name="pageHistory"')) throw new Error("an answer was rejected");
}

/** One saved copy is enough. Asking the visitor to try again would create a duplicate. */
export async function settle(jobs: Record<string, Promise<void>>): Promise<RegisterResult> {
  const results = await Promise.allSettled(Object.values(jobs));
  results.forEach((result, i) => {
    if (result.status === "rejected") console.error(`Registration not saved in ${Object.keys(jobs)[i]}:`, String(result.reason));
  });
  return results.some((result) => result.status === "fulfilled") ? "sent" : "failed";
}
