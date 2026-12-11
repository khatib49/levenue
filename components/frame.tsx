/* eslint-disable @next/next/no-img-element */
import { Wordmark } from "./wordmark";

/**
 * A photo, or, until the team uploads one, a monochrome panel with the wordmark so the page still looks finished.
 */
export function Frame({ src, alt, className = "", tone = "light" }: { src?: string; alt: string; className?: string; tone?: "light" | "dark" }) {
  if (src) {
    return <img src={src} alt={alt} loading="lazy" className={`h-full w-full object-cover ${className}`} />;
  }
  const dark = tone === "dark";
  return (
    <div
      role="img"
      aria-label={alt}
      className={`relative flex h-full w-full items-center justify-center overflow-hidden ${dark ? "bg-night text-white/80" : "bg-mist text-ink/70"} ${className}`}
    >
      <div className={`absolute -inset-1/4 animate-drift ${dark ? "opacity-60" : "opacity-70"}`}>
        <div className={`absolute left-[15%] top-[20%] size-1/2 rounded-full blur-3xl ${dark ? "bg-white/10" : "bg-white"}`} />
        <div className={`absolute bottom-[10%] right-[10%] size-2/5 rounded-full blur-3xl ${dark ? "bg-champagne/20" : "bg-champagne/15"}`} />
      </div>
      <Wordmark size="md" className="relative opacity-80" />
    </div>
  );
}
