import { ExternalLink as ExternalIcon } from "lucide-react";
import { Skeleton } from "@/components/ui/Skeleton";
import { getCountryIntro } from "@/lib/wikimedia";

// Introducción del país en español (Wikipedia). Si no está disponible,
// usa la descripción en inglés de REST Countries.
export async function CountryIntro({
   alpha3,
   fallback,
}: {
   alpha3: string;
   fallback?: string;
}) {
   const intro = await getCountryIntro(alpha3).catch(() => undefined);

   if (!intro) {
      if (!fallback) {
         return <p className="text-muted">No hay una descripción disponible.</p>;
      }
      return (
         <>
            <p className="leading-relaxed text-pretty" lang="en">
               {fallback}
            </p>
            <p className="text-sm text-muted">Texto disponible solo en inglés.</p>
         </>
      );
   }

   return (
      <>
         <p className="leading-relaxed text-pretty">{intro.text}</p>
         <p className="text-sm text-muted">
            Fuente: Wikipedia en español (CC BY-SA 4.0).{" "}
            <a
               href={intro.url}
               target="_blank"
               rel="noopener noreferrer"
               className="focus-ring inline-flex items-center gap-1 rounded font-semibold text-accent hover:underline"
            >
               Seguir leyendo
               <ExternalIcon className="size-3.5 opacity-60" aria-hidden="true" />
               <span className="sr-only">(se abre en una pestaña nueva)</span>
            </a>
         </p>
      </>
   );
}

export function CountryIntroSkeleton() {
   return (
      <div className="flex flex-col gap-2" aria-hidden="true">
         <Skeleton className="h-4 w-full" />
         <Skeleton className="h-4 w-full" />
         <Skeleton className="h-4 w-11/12" />
         <Skeleton className="h-4 w-2/3" />
      </div>
   );
}
