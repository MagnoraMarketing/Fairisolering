/**
 * Simpel, sikker admin-session: HMAC-SHA256-signeret cookie (Web Crypto – virker i både middleware og Node).
 * Adgangskode sættes i ADMIN_PASSWORD, nøgle i ADMIN_SESSION_SECRET.
 */
export const SESSION_COOKIE = "fi_admin";
const MAX_AGE = 60 * 60 * 12; // 12 timer

const enc = new TextEncoder();

async function key() {
  const secret = process.env.ADMIN_SESSION_SECRET;
  if (!secret || secret.length < 32) throw new Error("ADMIN_SESSION_SECRET mangler eller er for kort (min. 32 tegn)");
  return crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign", "verify"]);
}

const b64url = (buf: ArrayBuffer) => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const fromB64url = (s: string) => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));

export async function createSessionToken() {
  const exp = Math.floor(Date.now() / 1000) + MAX_AGE;
  const payload = `admin.${exp}`;
  const sig = await crypto.subtle.sign("HMAC", await key(), enc.encode(payload));
  return { token: `${payload}.${b64url(sig)}`, maxAge: MAX_AGE };
}

export async function verifySessionToken(token?: string | null) {
  if (!token) return false;
  const parts = token.split(".");
  if (parts.length !== 3) return false;
  const [who, exp, sig] = parts;
  if (who !== "admin" || Number(exp) < Date.now() / 1000) return false;
  try {
    return await crypto.subtle.verify("HMAC", await key(), fromB64url(sig), enc.encode(`${who}.${exp}`));
  } catch {
    return false;
  }
}

/** Konstant-tids sammenligning af adgangskode */
export async function checkPassword(input: string) {
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected || expected.length < 12) return false;
  const [a, b] = await Promise.all([crypto.subtle.digest("SHA-256", enc.encode(input)), crypto.subtle.digest("SHA-256", enc.encode(expected))]);
  const x = new Uint8Array(a);
  const y = new Uint8Array(b);
  let diff = 0;
  for (let i = 0; i < x.length; i++) diff |= x[i] ^ y[i];
  return diff === 0;
}
