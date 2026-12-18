import { cn } from "@/lib/cn";

// Bloque gris animado mientras carga el contenido.
export function Skeleton({ className }: { className?: string }) {
   return (
      <div
         aria-hidden="true"
         className={cn(
            "rounded-xl bg-surface-muted motion-safe:animate-pulse",
            className
         )}
      />
   );
}
