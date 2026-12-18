import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { buttonClasses } from "@/components/ui/Button";
import { cn } from "@/lib/cn";
import { HomeQuery, PAGE_SIZE, homeHref } from "@/lib/search-params";

type PageItem = number | "ellipsis-start" | "ellipsis-end";

// Siempre la primera y la última, la actual y sus vecinas, y "…" en los huecos.
// Ejemplo (página 7 de 22): 1 … 6 7 8 … 22
export function pageItems(current: number, total: number): PageItem[] {
   if (total <= 7) {
      return Array.from({ length: total }, (_, i) => i + 1);
   }
   const pages = new Set([1, total, current - 1, current, current + 1]);
   // Cerca de los extremos se muestran más números para evitar "1 … 2".
   if (current <= 3) [2, 3, 4].forEach((p) => pages.add(p));
   if (current >= total - 2) [total - 3, total - 2, total - 1].forEach((p) => pages.add(p));

   const sorted = [...pages].filter((p) => p >= 1 && p <= total).sort((a, b) => a - b);
   const items: PageItem[] = [];
   sorted.forEach((page, index) => {
      const previous = sorted[index - 1];
      if (previous && page - previous > 1) {
         items.push(index === 1 ? "ellipsis-start" : "ellipsis-end");
      }
      items.push(page);
   });
   return items;
}

interface PaginationProps {
   query: HomeQuery;
   totalItems: number;
}

export function Pagination({ query, totalItems }: PaginationProps) {
   const totalPages = Math.ceil(totalItems / PAGE_SIZE);
   if (totalPages <= 1) return null;

   const current = Math.min(query.page, totalPages);
   const href = (page: number) => homeHref({ ...query, page }, { toResults: true });
   const from = (current - 1) * PAGE_SIZE + 1;
   const to = Math.min(current * PAGE_SIZE, totalItems);

   return (
      <nav
         aria-label="Paginación de resultados"
         className="flex flex-col items-center gap-4 border-t border-border pt-6 sm:flex-row sm:justify-between"
      >
         <p className="text-sm text-muted">
            Mostrando <span className="font-semibold text-fg">{from}–{to}</span> de{" "}
            <span className="font-semibold text-fg">{totalItems.toLocaleString("es")}</span>
         </p>

         <ul className="flex items-center gap-1.5">
            <li>
               <StepLink
                  href={current > 1 ? href(current - 1) : undefined}
                  label="Anterior"
                  icon={<ChevronLeft className="size-4" aria-hidden="true" />}
               />
            </li>

            {/* Números: solo desde pantallas medianas. */}
            {pageItems(current, totalPages).map((item) =>
               typeof item === "number" ? (
                  <li key={item} className="hidden sm:block">
                     <Link
                        href={href(item)}
                        aria-current={item === current ? "page" : undefined}
                        aria-label={`Página ${item}`}
                        className={buttonClasses({
                           variant: "chip",
                           size: "sm",
                           className: "rounded-xl tabular-nums",
                        })}
                     >
                        {item}
                     </Link>
                  </li>
               ) : (
                  <li key={item} aria-hidden="true" className="hidden px-1 text-muted sm:block">
                     …
                  </li>
               )
            )}

            {/* En móvil, solo el texto "Página X de Y". */}
            <li className="px-3 text-sm font-semibold tabular-nums sm:hidden">
               Página {current} de {totalPages}
            </li>

            <li>
               <StepLink
                  href={current < totalPages ? href(current + 1) : undefined}
                  label="Siguiente"
                  icon={<ChevronRight className="size-4" aria-hidden="true" />}
                  iconAfter
               />
            </li>
         </ul>
      </nav>
   );
}

// Enlace "Anterior"/"Siguiente". Sin href se muestra deshabilitado
// (un enlace sin destino no se puede enfocar ni activar).
function StepLink({
   href,
   label,
   icon,
   iconAfter = false,
}: {
   href?: string;
   label: string;
   icon: React.ReactNode;
   iconAfter?: boolean;
}) {
   const className = buttonClasses({
      variant: "secondary",
      size: "sm",
      className: cn("gap-1", iconAfter ? "pr-2.5 pl-3.5" : "pr-3.5 pl-2.5"),
   });
   const content = (
      <>
         {!iconAfter && icon}
         {label}
         {iconAfter && icon}
      </>
   );

   if (!href) {
      return (
         <span role="link" aria-disabled="true" className={className}>
            {content}
         </span>
      );
   }
   return (
      <Link href={href} className={className} rel={label === "Anterior" ? "prev" : "next"}>
         {content}
      </Link>
   );
}
