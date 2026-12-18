import Link from "next/link";
import type { Country } from "@/lib/countries";

export function CountryCard({ country }: { country: Country }) {
   const capitals = (country.capitals ?? []).map((c) => c.name).join(", ");
   const flag = country.flag?.url_png;
   const code = country.codes?.alpha_3;
   const cardClasses =
      "flex h-full flex-col overflow-hidden rounded-lg bg-element shadow-soft transition";

   const content = (
      <>
         {flag ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
               src={flag}
               alt={`Bandera de ${country.names.common}`}
               loading="lazy"
               className="h-48 w-full object-cover"
            />
         ) : (
            <div
               role="img"
               aria-label={`${country.names.common}: bandera no disponible`}
               className="h-48 w-full bg-foreground/10"
            />
         )}
         <div className="p-6">
            <h2 className="mb-4 text-lg font-semibold">
               {country.names.common}
            </h2>
            <dl className="space-y-1 text-sm font-light">
               <Detail label="Population">
                  {(country.population ?? 0).toLocaleString("en-US")}
               </Detail>
               <Detail label="Region">{country.region}</Detail>
               <Detail label="Capital">{capitals || "—"}</Detail>
            </dl>
         </div>
      </>
   );

   // Algunos territorios (por ejemplo Abkhazia) no tienen código ISO y no
   // tienen página de detalle: se muestran sin enlace.
   if (!code) {
      return <div className={cardClasses}>{content}</div>;
   }

   return (
      <Link
         href={`/description/${encodeURIComponent(code)}`}
         className={`${cardClasses} hover:-translate-y-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground`}
      >
         {content}
      </Link>
   );
}

function Detail({
   label,
   children,
}: {
   label: string;
   children: React.ReactNode;
}) {
   return (
      <div className="flex gap-2">
         <dt className="font-semibold">{label}:</dt>
         <dd>{children}</dd>
      </div>
   );
}
