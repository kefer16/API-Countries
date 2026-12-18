import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export function Badge({
   children,
   tone = "neutral",
   className,
}: {
   children: ReactNode;
   tone?: "neutral" | "accent";
   className?: string;
}) {
   return (
      <span
         className={cn(
            "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold",
            tone === "accent"
               ? "bg-accent-soft text-accent-soft-fg"
               : "bg-surface-muted text-muted",
            className
         )}
      >
         {children}
      </span>
   );
}
