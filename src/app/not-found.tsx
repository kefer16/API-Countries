import Link from "next/link";
import { Compass } from "lucide-react";
import { buttonClasses } from "@/components/ui/Button";

export default function NotFound() {
   return (
      <main
         id="contenido"
         className="mx-auto flex max-w-xl flex-col items-center gap-5 px-4 py-24 text-center"
      >
         <span className="inline-flex size-16 items-center justify-center rounded-full bg-accent-soft text-accent-soft-fg">
            <Compass className="size-8" aria-hidden="true" />
         </span>
         <h1 className="text-3xl font-extrabold">No encontramos ese país</h1>
         <p className="text-muted">
            Puede que el enlace esté mal escrito o que el país no exista.
            Búscalo por su nombre desde el inicio.
         </p>
         <Link href="/" className={buttonClasses({ variant: "primary" })}>
            Ir a la búsqueda
         </Link>
      </main>
   );
}
