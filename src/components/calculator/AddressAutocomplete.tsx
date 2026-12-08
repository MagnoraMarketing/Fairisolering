"use client";
import { useEffect, useId, useRef, useState } from "react";
import { Loader2, MapPin, Search } from "lucide-react";
import type { AddressSuggestion } from "@/lib/bbr/types";

export function AddressAutocomplete({
  onSelect,
  initial = "",
  autoFocus = false,
  size = "lg",
  placeholder = "Skriv din adresse, fx Birkevej 5, 2635",
  buttonLabel,
  onFocusStart,
}: {
  onSelect: (a: AddressSuggestion) => void;
  initial?: string;
  autoFocus?: boolean;
  size?: "md" | "lg";
  placeholder?: string;
  buttonLabel?: string;
  onFocusStart?: () => void;
}) {
  const [q, setQ] = useState(initial);
  const [items, setItems] = useState<AddressSuggestion[]>([]);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const started = useRef(false);
  const skipNext = useRef(false);
  const listId = useId();

  useEffect(() => {
    if (skipNext.current) {
      skipNext.current = false;
      return;
    }
    const term = q.trim();
    if (term.length < 2) {
      setItems([]);
      return;
    }
    const ctrl = new AbortController();
    const t = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/address/search?q=${encodeURIComponent(term)}`, { signal: ctrl.signal });
        const json = await res.json();
        setItems(json.results ?? []);
        setError(json.error ?? null);
        setOpen(true);
        setActive(-1);
      } catch (e) {
        if ((e as Error).name !== "AbortError") setError("Adressesøgningen svarer ikke lige nu.");
      } finally {
        setLoading(false);
      }
    }, 220);
    return () => {
      clearTimeout(t);
      ctrl.abort();
    };
  }, [q]);

  function choose(a: AddressSuggestion) {
    if (a.type === "vej") {
      setQ(a.text.replace(/\s*$/, " "));
      inputRef.current?.focus();
      return;
    }
    skipNext.current = true;
    setQ(a.text);
    setOpen(false);
    onSelect(a);
  }

  function onKey(e: React.KeyboardEvent) {
    if (!open || !items.length) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((i) => Math.min(items.length - 1, i + 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((i) => Math.max(0, i - 1));
    } else if (e.key === "Enter") {
      e.preventDefault();
      choose(items[Math.max(0, active)]);
    } else if (e.key === "Escape") setOpen(false);
  }

  const big = size === "lg";
  return (
    <div className="relative">
      <div className={`flex items-center gap-2 rounded-2xl border border-forest-900/15 bg-white shadow-soft transition focus-within:border-forest-500 focus-within:ring-4 focus-within:ring-forest-200/60 ${big ? "p-2 pl-4" : "p-1.5 pl-3.5"}`}>
        <MapPin size={big ? 22 : 18} className="shrink-0 text-forest-500" aria-hidden />
        <input
          ref={inputRef}
          type="text"
          inputMode="search"
          autoComplete="off"
          autoFocus={autoFocus}
          role="combobox"
          aria-expanded={open}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={active >= 0 ? `${listId}-${active}` : undefined}
          aria-label="Din adresse"
          value={q}
          placeholder={placeholder}
          onChange={(e) => {
            setQ(e.target.value);
            setOpen(true);
          }}
          onFocus={() => {
            if (!started.current) {
              started.current = true;
              onFocusStart?.();
            }
            if (items.length) setOpen(true);
          }}
          onBlur={() => setTimeout(() => setOpen(false), 150)}
          onKeyDown={onKey}
          className={`min-w-0 flex-1 bg-transparent text-ink outline-none placeholder:text-stone-700/45 ${big ? "py-3 text-[17px]" : "py-2 text-[15px]"}`}
        />
        {loading && <Loader2 size={18} className="animate-spin text-forest-400" aria-hidden />}
        {buttonLabel && (
          <button type="button" onClick={() => (items[0] ? choose(items[0]) : inputRef.current?.focus())} className={`btn-primary shrink-0 ${big ? "" : "!py-2.5 !px-4 text-sm"}`}>
            <Search size={17} /> <span className="hidden sm:inline">{buttonLabel}</span>
          </button>
        )}
      </div>
      {open && (items.length > 0 || error) && (
        <ul id={listId} role="listbox" className="absolute left-0 right-0 top-full z-30 mt-2 max-h-80 overflow-auto rounded-2xl border border-forest-900/10 bg-white p-1.5 shadow-lift">
          {error && !items.length && <li className="px-4 py-3 text-sm text-stone-700">{error}</li>}
          {items.map((a, i) => (
            <li
              key={a.id}
              id={`${listId}-${i}`}
              role="option"
              aria-selected={i === active}
              onMouseDown={(e) => {
                e.preventDefault();
                choose(a);
              }}
              onMouseEnter={() => setActive(i)}
              className={`flex cursor-pointer items-center gap-3 rounded-xl px-3.5 py-2.5 text-[15px] ${i === active ? "bg-forest-50" : ""}`}
            >
              <MapPin size={16} className="shrink-0 text-forest-400" />
              <span className="text-forest-900">{a.text}</span>
              {a.type === "vej" && <span className="ml-auto text-xs text-stone-700/60">vælg nummer</span>}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
