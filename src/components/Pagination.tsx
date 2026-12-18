import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button, buttonClasses } from "@/components/ui/Button";
import { HomeQuery, homeHref } from "@/lib/search-params";

const WINDOW_SIZE = 3;

// Páginas visibles alrededor de la actual (por ejemplo 4 5 6 de 32).
function visiblePages(current: number, total: number): number[] {
   const start = Math.min(
      Math.max(current - 1, 1),
      Math.max(total - WINDOW_SIZE + 1, 1)
   );
   const end = Math.min(start + WINDOW_SIZE - 1, total);
   return Array.from({ length: end - start + 1 }, (_, i) => start + i);
}

interface PaginationProps {
   query: HomeQuery;
   totalPages: number;
}

export function Pagination({ query, totalPages }: PaginationProps) {
   if (totalPages <= 1) return null;

   const current = Math.min(query.page, totalPages);
   const pages = visiblePages(current, totalPages);
   const href = (page: number) => homeHref({ ...query, page });
   const first = pages[0];
   const last = pages[pages.length - 1];

   return (
      <nav aria-label="Paginación" className="flex justify-center p-5">
         <ul className="flex items-center gap-2">
            <li>
               {current > 1 ? (
                  <Link
                     href={href(current - 1)}
                     aria-label="Página anterior"
                     className={buttonClasses({ size: "icon" })}
                  >
                     <ChevronLeft className="size-4" />
                  </Link>
               ) : (
                  <Button size="icon" disabled aria-label="Página anterior">
                     <ChevronLeft className="size-4" />
                  </Button>
               )}
            </li>

            {first > 1 && (
               <>
                  <PageLink href={href(1)} page={1} />
                  {first > 2 && <Ellipsis />}
               </>
            )}

            {pages.map((page) => (
               <PageLink
                  key={page}
                  href={href(page)}
                  page={page}
                  active={page === current}
               />
            ))}

            {last < totalPages && (
               <>
                  {last < totalPages - 1 && <Ellipsis />}
                  <PageLink href={href(totalPages)} page={totalPages} />
               </>
            )}

            <li>
               {current < totalPages ? (
                  <Link
                     href={href(current + 1)}
                     aria-label="Página siguiente"
                     className={buttonClasses({ size: "icon" })}
                  >
                     <ChevronRight className="size-4" />
                  </Link>
               ) : (
                  <Button size="icon" disabled aria-label="Página siguiente">
                     <ChevronRight className="size-4" />
                  </Button>
               )}
            </li>
         </ul>
      </nav>
   );
}

function PageLink({
   href,
   page,
   active = false,
}: {
   href: string;
   page: number;
   active?: boolean;
}) {
   return (
      <li>
         <Link
            href={href}
            aria-current={active ? "page" : undefined}
            className={buttonClasses({
               size: "sm",
               active,
               className: "font-light",
            })}
         >
            {page}
         </Link>
      </li>
   );
}

function Ellipsis() {
   return (
      <li aria-hidden="true" className="px-1 font-light">
         …
      </li>
   );
}
