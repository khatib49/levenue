/** The Le Venue logo set in type: a high-contrast serif name over spaced capitals. */
export function Wordmark({ className = "", size = "md", subtitle = true }: { className?: string; size?: "sm" | "md" | "lg" | "xl"; subtitle?: boolean }) {
  const name = { sm: "text-2xl", md: "text-3xl", lg: "text-5xl", xl: "text-6xl sm:text-8xl" }[size];
  const caps = { sm: "text-[7px]", md: "text-[8px]", lg: "text-[11px]", xl: "text-[11px] sm:text-sm" }[size];
  return (
    <span dir="ltr" className={`inline-flex flex-col items-center leading-none ${className}`}>
      <span className={`font-[family-name:var(--font-playfair)] font-normal tracking-[-0.02em] ${name}`}>LeVenue</span>
      {subtitle ? <span className={`mt-[0.45em] font-[family-name:var(--font-montserrat)] font-medium tracking-[0.18em] ${caps}`}>WEDDINGS &amp; EVENTS</span> : null}
    </span>
  );
}
