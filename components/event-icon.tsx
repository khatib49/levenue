import { Briefcase, Cake, Gem, Heart, Music2, PartyPopper, ScrollText, Sparkles, Wine, type LucideIcon } from "lucide-react";

export const EVENT_ICONS: Record<string, LucideIcon> = {
  heart: Heart,
  gem: Gem,
  scroll: ScrollText,
  sparkles: Sparkles,
  cake: Cake,
  briefcase: Briefcase,
  party: PartyPopper,
  wine: Wine,
  music: Music2,
};

export function EventIcon({ name, className = "size-6" }: { name: string; className?: string }) {
  const Icon = EVENT_ICONS[name] ?? Sparkles;
  return <Icon className={className} strokeWidth={1.3} />;
}
