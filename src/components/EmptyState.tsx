import Link from "next/link";
import { SearchX } from "lucide-react";
import { buttonClasses } from "@/components/ui/Button";
import { HomeQuery, homeHref } from "@/lib/search-params";

export function EmptyState({ query }: { query: HomeQuery }) {
   const hasRegion = query.region !== "all";

   return (
      <div className="flex flex-col items-center gap-4 rounded-2xl border border-dashed border-border px-6 py-16 text-center">
         <span className="inline-flex size-14 items-center justify-center rounded-full bg-surface-muted text-muted">
            <SearchX className="size-7" aria-hidden="true" />
         </span>
         <div className="flex flex-col gap-1">
            <h3 className="text-lg font-bold">No encontramos países</h3>
            <p className="max-w-md text-muted">
               {query.search
                  ? `No hay resultados para “${query.search}”${hasRegion ? " en esta región" : ""}. Prueba con otro nombre, en español o en inglés.`
                  : "No hay países en esta región."}
            </p>
         </div>
         <div className="flex flex-wrap justify-center gap-2">
            {query.search && (
               <Link
                  href={homeHref({ ...query, search: "", page: 1 })}
                  className={buttonClasses({ variant: "secondary" })}
               >
                  Borrar búsqueda
               </Link>
            )}
            {hasRegion && (
               <Link
                  href={homeHref({ ...query, region: "all", page: 1 })}
                  className={buttonClasses({ variant: "secondary" })}
               >
                  Buscar en todas las regiones
               </Link>
            )}
         </div>
      </div>
   );
}
