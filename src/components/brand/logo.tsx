import Link from "next/link";
import { Flame } from "lucide-react";
import { cn } from "@/lib/utils";

export function Logo({
  href = "/",
  className,
  showWordmark = true,
}: {
  href?: string;
  className?: string;
  showWordmark?: boolean;
}) {
  return (
    <Link href={href} className={cn("group inline-flex items-center gap-2.5", className)}>
      <span className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand-300 via-brand-500 to-brand-700 shadow-lg shadow-brand-500/25 transition-transform group-hover:scale-105">
        <Flame className="h-5 w-5 text-ink-900" strokeWidth={2.4} />
      </span>
      {showWordmark ? (
        <span className="font-display text-lg font-semibold tracking-tight text-white">
          Career<span className="text-brand-400">OS</span>
        </span>
      ) : null}
    </Link>
  );
}
