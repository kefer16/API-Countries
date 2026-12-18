"use client";

import { TriangleAlert } from "lucide-react";
import { Button } from "@/components/ui/Button";

export default function Error({ reset }: { reset: () => void }) {
   return (
      <main
         id="contenido"
         className="mx-auto flex max-w-xl flex-col items-center gap-5 px-4 py-24 text-center"
      >
         <span className="inline-flex size-16 items-center justify-center rounded-full bg-surface-muted text-muted">
            <TriangleAlert className="size-8" aria-hidden="true" />
         </span>
         <h1 className="text-3xl font-extrabold">Algo salió mal</h1>
         <p className="text-muted">Ocurrió un error inesperado. Vuelve a intentarlo.</p>
         <Button variant="primary" onClick={reset}>
            Reintentar
         </Button>
      </main>
   );
}
