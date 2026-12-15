/**
 * Optional accounts (owner decision, third round): Continue with Google only, via Supabase Auth.
 * - Project URL + publishable key only. Never a secret key.
 * - supabase-js is lazy-loaded: the three tabs never wait for it and work when Supabase is down.
 * - PKCE flow; redirects go only to fixed paths on our own origin, never built from user input.
 */
import type { SupabaseClient, Session } from "@supabase/supabase-js";

export type Role = "user" | "super_admin";
export type AuthState = { configured: boolean; session: Session | null; name: string; email: string };

const URL_ = (import.meta.env.VITE_SUPABASE_URL ?? "") as string;
const KEY = (import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ?? "") as string;
export const authConfigured = (): boolean => /^https?:\/\/[^\s/]+$/.test(URL_) && KEY.startsWith("sb_publishable_");

/** Allowed redirect targets. Each must be listed exactly in Supabase → Authentication → URL Configuration. */
export const REDIRECT_PATHS = ["/", "/agents/"] as const;
export function redirectUrl(path: (typeof REDIRECT_PATHS)[number], origin = location.origin): string {
  if (!REDIRECT_PATHS.includes(path)) throw new Error("redirect path not allowed");
  return origin + path;
}

let clientPromise: Promise<SupabaseClient> | null = null;
export function getClient(): Promise<SupabaseClient> {
  if (!authConfigured()) return Promise.reject(new Error("Sign-in is not set up on this site."));
  clientPromise ??= import("@supabase/supabase-js").then(({ createClient }) =>
    createClient(URL_, KEY, { auth: { flowType: "pkce", detectSessionInUrl: true, persistSession: true, autoRefreshToken: true } }));
  return clientPromise;
}

/** True when the page was opened by the OAuth redirect (?code=...) or an OAuth error. */
export const isAuthRedirect = (u = new URL(location.href)) => u.searchParams.has("code") || u.searchParams.has("error_description");

/** Finish a Google redirect, then remove the one-time code from the address bar. */
export async function completeRedirect(): Promise<string | null> {
  const u = new URL(location.href);
  const err = u.searchParams.get("error_description");
  const client = await getClient();
  if (u.searchParams.has("code")) {
    const { data } = await client.auth.getSession(); // detectSessionInUrl exchanges the code during init
    if (!data.session) { const code = u.searchParams.get("code")!; await client.auth.exchangeCodeForSession(code).catch(() => null); }
  }
  for (const k of ["code", "error", "error_code", "error_description", "state", "sb_flow_id"]) u.searchParams.delete(k);
  history.replaceState(history.state, "", u.pathname + (u.search ? u.search : "") + u.hash);
  return err ? "Google sign-in didn't finish. You can try again any time." : null;
}

export async function getAuthState(): Promise<AuthState> {
  if (!authConfigured()) return { configured: false, session: null, name: "", email: "" };
  const client = await getClient();
  const { data } = await client.auth.getSession();
  const s = data.session;
  const meta = (s?.user.user_metadata ?? {}) as { full_name?: string; name?: string };
  return { configured: true, session: s, name: meta.full_name ?? meta.name ?? "", email: s?.user.email ?? "" };
}

export async function signInWithGoogle(path: (typeof REDIRECT_PATHS)[number]): Promise<void> {
  const client = await getClient();
  const { error } = await client.auth.signInWithOAuth({ provider: "google", options: { redirectTo: redirectUrl(path) } });
  if (error) throw new Error("Google sign-in couldn't start. Please try again.");
}

/** Sign out of this device only (supabase-js defaults to global). Falls back to a local sign-out when offline. */
export async function signOut(): Promise<void> {
  const client = await getClient();
  const { error } = await client.auth.signOut({ scope: "local" });
  if (error) await client.auth.signOut({ scope: "local" }).catch(() => {});
}

/** Reads the caller's own profile row (RLS allows only that). Cosmetic in the browser; the functions re-check. */
export async function getMyRole(): Promise<Role | null> {
  const client = await getClient();
  const { data: s } = await client.auth.getSession();
  if (!s.session) return null;
  const { data, error } = await client.from("profiles").select("role").eq("id", s.session.user.id).maybeSingle();
  if (error || !data) return null;
  return data.role === "super_admin" ? "super_admin" : "user";
}

/** Deletes the signed-in user's own account via the delete_my_account() database function (no secret key). */
export async function deleteMyAccount(): Promise<void> {
  const client = await getClient();
  const { error } = await client.rpc("delete_my_account");
  if (error) throw new Error("We couldn't delete your account just now. Please try again.");
  await client.auth.signOut({ scope: "local" }).catch(() => {});
}

export async function accessToken(): Promise<string | null> {
  const client = await getClient();
  const { data } = await client.auth.getSession();
  return data.session?.access_token ?? null;
}
