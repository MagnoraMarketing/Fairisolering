export function Logo({ className = "", light = false }: { className?: string; light?: boolean }) {
  const fg = light ? "#ffffff" : "#1f3d2f";
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <svg width="34" height="34" viewBox="0 0 40 40" aria-hidden="true">
        <rect width="40" height="40" rx="11" fill={light ? "rgba(255,255,255,0.12)" : "#1f3d2f"} />
        <path d="M9 21.5 20 12l11 9.5" fill="none" stroke="#e7a77c" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M12.5 20v9.5h15V20" fill="none" stroke="#fff" strokeWidth="2.4" strokeLinejoin="round" />
        <path d="M16.5 24.5h7M16.5 27.5h7" stroke="#9dbca9" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
      <span className="leading-none">
        <span className="block font-display text-[19px] font-semibold tracking-tight" style={{ color: fg }}>Fair Isolering</span>
        <span className={`mt-1.5 block whitespace-nowrap text-[9.5px] font-medium uppercase tracking-[0.16em] ${light ? "text-white/60" : "text-forest-500"}`}>Isolering &amp; energiforbedring</span>
      </span>
    </span>
  );
}
