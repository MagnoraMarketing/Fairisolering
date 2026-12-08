"use client";
import { useActionState, useEffect, useRef } from "react";
import { addReview } from "./actions";

export function ReviewForm() {
  const [state, action, pending] = useActionState(addReview, {});
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => { if (state.ok) ref.current?.reset(); }, [state]);
  return (
    <form ref={ref} action={action} className="card grid gap-3 p-5 sm:grid-cols-2">
      <div><label className="label" htmlFor="author">Navn</label><input id="author" name="author" required className="input" /></div>
      <div><label className="label" htmlFor="city">By</label><input id="city" name="city" className="input" /></div>
      <div><label className="label" htmlFor="source">Kilde</label><input id="source" name="source" required placeholder="Trustpilot / Google" className="input" /></div>
      <div><label className="label" htmlFor="sourceUrl">Link til anmeldelsen</label><input id="sourceUrl" name="sourceUrl" type="url" className="input" /></div>
      <div><label className="label" htmlFor="rating">Stjerner</label><select id="rating" name="rating" className="input" defaultValue="5">{[5, 4, 3, 2, 1].map((n) => <option key={n}>{n}</option>)}</select></div>
      <div><label className="label" htmlFor="reviewDate">Dato</label><input id="reviewDate" name="reviewDate" type="date" required className="input" /></div>
      <div className="sm:col-span-2"><label className="label" htmlFor="text">Tekst (ordret)</label><textarea id="text" name="text" rows={3} required className="input" /></div>
      <label className="flex items-center gap-2.5 text-sm font-medium sm:col-span-2"><input type="checkbox" name="verified" className="h-4 w-4 accent-forest-700" /> Jeg har kontrolleret, at anmeldelsen er ægte og gengivet ordret</label>
      {state.error && <p role="alert" className="text-sm text-red-700 sm:col-span-2">{state.error}</p>}
      <button disabled={pending} className="btn-dark sm:col-span-2 sm:justify-self-start">Tilføj anmeldelse</button>
    </form>
  );
}
