"use client";

import { Button } from "@/components/ui/Button";

export default function Error({ reset }: { reset: () => void }) {
   return (
      <main className="mx-auto flex max-w-310 flex-col items-center gap-6 px-5 py-24 text-center">
         <h1 className="text-3xl font-extrabold">Something went wrong</h1>
         <p className="font-light">Ocurrió un error inesperado.</p>
         <Button onClick={reset} className="font-light">
            Try again
         </Button>
      </main>
   );
}
