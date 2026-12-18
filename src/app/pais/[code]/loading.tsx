import { Skeleton } from "@/components/ui/Skeleton";

// Esqueleto de la ficha de un país mientras llegan los datos.
export default function Loading() {
   return (
      <main
         className="mx-auto flex max-w-6xl flex-col gap-8 px-4 py-8 sm:px-6 sm:py-10"
         aria-busy="true"
      >
         <p className="sr-only" role="status">
            Cargando la ficha del país…
         </p>
         <Skeleton className="h-5 w-48" />
         <div className="grid gap-8 lg:grid-cols-[1fr_minmax(0,420px)] lg:items-center">
            <div className="flex flex-col gap-4">
               <Skeleton className="h-6 w-32 rounded-full" />
               <Skeleton className="h-12 w-2/3" />
               <Skeleton className="h-20 w-full" />
               <div className="flex gap-2">
                  <Skeleton className="h-11 w-36" />
                  <Skeleton className="h-11 w-32" />
               </div>
            </div>
            <Skeleton className="aspect-3/2 w-full rounded-2xl" />
         </div>
         <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {Array.from({ length: 4 }, (_, i) => (
               <Skeleton key={i} className="h-24 rounded-2xl" />
            ))}
         </div>
         <div className="grid gap-5 lg:grid-cols-2">
            <Skeleton className="h-64 rounded-2xl" />
            <Skeleton className="h-64 rounded-2xl" />
         </div>
      </main>
   );
}
