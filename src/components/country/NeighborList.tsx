import Link from "next/link";
import type { CountrySummary } from "@/lib/countries";
import { countryName, smallFlagUrl } from "@/lib/format";

export function NeighborList({ neighbors }: { neighbors: CountrySummary[] }) {
   return (
      <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
         {neighbors.map((neighbor) => {
            const flag = smallFlagUrl(neighbor.flag?.url_png);
            return (
               <li key={neighbor.codes.alpha_3}>
                  <Link
                     href={`/pais/${encodeURIComponent(neighbor.codes.alpha_3 ?? "")}`}
                     className="focus-ring flex items-center gap-3 rounded-xl border border-border bg-surface p-2.5 pr-4 font-semibold hover:border-accent/60 hover:bg-surface-muted motion-safe:transition-colors"
                  >
                     <span className="h-8 w-12 shrink-0 overflow-hidden rounded-md bg-surface-muted shadow-sm">
                        {flag && (
                           // eslint-disable-next-line @next/next/no-img-element
                           <img
                              src={flag}
                              alt=""
                              loading="lazy"
                              className="size-full object-cover"
                           />
                        )}
                     </span>
                     {countryName(neighbor)}
                  </Link>
               </li>
            );
         })}
      </ul>
   );
}
