"use client";
import { useState } from "react";
import { Loader2, Lock } from "lucide-react";
import { Logo } from "@/components/ui/Logo";

export default function Login() {
  const [pw, setPw] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setErr(null);
    const res = await fetch("/api/admin/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ password: pw }) });
    if (res.ok) {
      const next = new URLSearchParams(window.location.search).get("next");
      window.location.href = next && next.startsWith("/admin") ? next : "/admin";
    } else {
      setErr((await res.json()).error ?? "Login fejlede");
      setBusy(false);
    }
  }
  return (
    <main className="grid min-h-screen place-items-center p-6">
      <form onSubmit={submit} className="card w-full max-w-sm p-8">
        <Logo />
        <h1 className="mt-8 font-sans text-xl font-semibold text-forest-900">Log ind på administration</h1>
        <label htmlFor="pw" className="label mt-6">Adgangskode</label>
        <input id="pw" type="password" autoComplete="current-password" className="input" value={pw} onChange={(e) => setPw(e.target.value)} autoFocus />
        {err && <p role="alert" className="mt-3 text-sm text-red-700">{err}</p>}
        <button disabled={busy} className="btn-dark mt-6 w-full">{busy ? <Loader2 className="animate-spin" size={17} /> : <Lock size={17} />} Log ind</button>
      </form>
    </main>
  );
}
