import Link from "next/link";
import { ArrowUpRight, MapPin, Users } from "lucide-react";
import type { CountrySummary } from "@/lib/countries";
import { Badge } from "@/components/ui/Badge";
import {
   capitalsText,
   countryName,
   formatCompact,
   regionName,
} from "@/lib/format";
import { cn } from "@/lib/cn";

export function CountryCard({ country }: { country: CountrySummary }) {
   const name = countryName(country);
   const code = country.codes.alpha_3;
   const capital = capitalsText(country);
   const flag = country.flag?.url_png;

   const content = (
      <>
         <div className="relative w-28 shrink-0 overflow-hidden bg-surface-muted sm:aspect-3/2 sm:w-auto">
            {flag && (
               // eslint-disable-next-line @next/next/no-img-element
               <img
                  src={flag}
                  alt=""
                  loading="lazy"
                  decoding="async"
                  className="size-full object-cover motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover:scale-105"
               />
            )}
         </div>
         <div className="flex min-w-0 flex-1 flex-col gap-2 p-3 sm:gap-3 sm:p-4">
            <div className="flex items-start justify-between gap-2">
               <h3 className="leading-snug font-bold sm:text-lg">{name}</h3>
               {code && (
                  <ArrowUpRight
                     className="mt-1 size-4 shrink-0 text-muted motion-safe:transition-transform motion-safe:group-hover:translate-x-0.5 motion-safe:group-hover:-translate-y-0.5"
                     aria-hidden="true"
                  />
               )}
            </div>
            <dl className="mt-auto flex flex-col gap-1.5 text-sm text-muted">
               <div className="flex items-center gap-2">
                  <dt>
                     <MapPin className="size-4" aria-hidden="true" />
                     <span className="sr-only">Capital</span>
                  </dt>
                  <dd className="truncate">{capital || "Sin capital"}</dd>
               </div>
               <div className="flex items-center gap-2">
                  <dt>
                     <Users className="size-4" aria-hidden="true" />
                     <span className="sr-only">Población</span>
                  </dt>
                  <dd>{formatCompact(country.population)} hab.</dd>
               </div>
            </dl>
            <div>
               <Badge>{regionName(country.region)}</Badge>
            </div>
         </div>
      </>
   );

   const cardClasses =
      "group flex h-full flex-row overflow-hidden rounded-2xl border border-border bg-surface shadow-sm sm:flex-col";

   // Algunos territorios (por ejemplo Abjasia) no tienen código ISO y no
   // tienen ficha: se muestran sin enlace.
   if (!code) {
      return (
         <article className={cardClasses} aria-label={name}>
            {content}
         </article>
      );
   }

   return (
      <Link
         href={`/pais/${encodeURIComponent(code)}`}
         className={cn(
            cardClasses,
            "focus-ring hover:border-accent/60 hover:shadow-md motion-safe:transition motion-safe:hover:-translate-y-0.5"
         )}
      >
         {content}
      </Link>
   );
}
