import { Camera, ExternalLink as ExternalIcon } from "lucide-react";
import { Skeleton } from "@/components/ui/Skeleton";
import { getCountryPlaces } from "@/lib/wikimedia";
import { PlaceGrid } from "./PlaceGrid";

const HEADING_ID = "lugares";

function SectionShell({ children, intro }: { children: React.ReactNode; intro?: React.ReactNode }) {
   return (
      <section aria-labelledby={HEADING_ID} className="flex flex-col gap-5">
         <div className="flex flex-col gap-1">
            <h2 id={HEADING_ID} className="flex items-center gap-2.5 text-2xl font-extrabold tracking-tight">
               <span
                  className="inline-flex size-9 items-center justify-center rounded-xl bg-accent-soft text-accent-soft-fg"
                  aria-hidden="true"
               >
                  <Camera className="size-5" />
               </span>
               Lugares que conocer
            </h2>
            {intro}
         </div>
         {children}
      </section>
   );
}

// Sitios Patrimonio de la Humanidad y otros lugares destacados del país.
export async function PlacesSection({
   alpha3,
   alpha2,
   countryName,
}: {
   alpha3: string;
   alpha2?: string;
   countryName: string;
}) {
   const { places, unescoTotal } = await getCountryPlaces(alpha3).catch(() => ({
      places: [],
      unescoTotal: 0,
   }));

   if (places.length === 0) {
      return (
         <SectionShell>
            <p className="rounded-2xl border border-border bg-surface p-6 text-muted">
               No pudimos cargar lugares de {countryName} en este momento.
            </p>
         </SectionShell>
      );
   }

   const onlyUnesco = places.every((p) => p.unesco);
   const intro =
      unescoTotal > 0 ? (
         <p className="text-muted">
            {countryName} tiene {unescoTotal}{" "}
            {unescoTotal === 1
               ? "sitio Patrimonio de la Humanidad"
               : "sitios Patrimonio de la Humanidad"}
            {onlyUnesco ? ", de los más conocidos a los menos." : " y otros lugares destacados."}
         </p>
      ) : (
         <p className="text-muted">Algunos de los lugares más conocidos de {countryName}.</p>
      );

   return (
      <SectionShell intro={intro}>
         <PlaceGrid places={places} countryName={countryName} />
         <div className="flex flex-col gap-2 text-sm text-muted sm:flex-row sm:items-center sm:justify-between">
            <p>
               Fotos de Wikimedia Commons y textos de Wikipedia, con licencias libres. Cada foto
               enlaza a su autor y licencia.
            </p>
            {unescoTotal > 0 && alpha2 && (
               <a
                  href={`https://whc.unesco.org/es/statesparties/${alpha2.toLowerCase()}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="focus-ring inline-flex shrink-0 items-center gap-1.5 rounded font-semibold text-accent hover:underline"
               >
                  Ver la lista oficial de la UNESCO
                  <ExternalIcon className="size-3.5 opacity-60" aria-hidden="true" />
                  <span className="sr-only">(se abre en una pestaña nueva)</span>
               </a>
            )}
         </div>
      </SectionShell>
   );
}

export function PlacesSkeleton() {
   return (
      <SectionShell
         intro={
            <p className="text-muted" role="status">
               Buscando lugares y fotos…
            </p>
         }
      >
         <ul className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3" aria-hidden="true">
            {Array.from({ length: 3 }, (_, i) => (
               <li key={i} className="overflow-hidden rounded-2xl border border-border bg-surface">
                  <Skeleton className="aspect-4/3 rounded-none" />
                  <div className="flex flex-col gap-3 p-4">
                     <Skeleton className="h-6 w-2/3" />
                     <Skeleton className="h-4 w-full" />
                     <Skeleton className="h-4 w-5/6" />
                  </div>
               </li>
            ))}
         </ul>
      </SectionShell>
   );
}
