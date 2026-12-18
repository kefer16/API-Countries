import { Skeleton } from "@/components/ui/Skeleton";

// Esqueleto de la página principal mientras llegan los datos.
export default function Loading() {
   return (
      <main
         className="mx-auto flex max-w-6xl flex-col gap-10 px-4 py-10 sm:px-6 sm:py-14"
         aria-busy="true"
      >
         <p className="sr-only" role="status">
            Cargando países…
         </p>
         <div className="flex flex-col gap-4">
            <Skeleton className="h-12 w-3/4 max-w-xl" />
            <Skeleton className="h-6 w-full max-w-2xl" />
            <Skeleton className="h-14 w-full rounded-2xl" />
         </div>
         <ul className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {Array.from({ length: 8 }, (_, i) => (
               <li key={i} className="overflow-hidden rounded-2xl border border-border bg-surface">
                  <Skeleton className="aspect-3/2 rounded-none" />
                  <div className="flex flex-col gap-3 p-4">
                     <Skeleton className="h-6 w-2/3" />
                     <Skeleton className="h-4 w-1/2" />
                     <Skeleton className="h-4 w-1/3" />
                  </div>
               </li>
            ))}
         </ul>
      </main>
   );
}
