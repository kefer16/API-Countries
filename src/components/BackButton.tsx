"use client";

import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/Button";

export function BackButton({ label = "Volver a la búsqueda" }: { label?: string }) {
   const router = useRouter();

   function goBack() {
      // Vuelve a la página anterior (la búsqueda con sus filtros);
      // si se entró directo a esta página, va al inicio.
      if (window.history.length > 1) {
         router.back();
      } else {
         router.push("/");
      }
   }

   return (
      <Button variant="secondary" onClick={goBack}>
         <ArrowLeft className="size-4" aria-hidden="true" />
         {label}
      </Button>
   );
}
