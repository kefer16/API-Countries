"use client";

import { useRouter } from "next/navigation";
import { MoveLeft } from "lucide-react";
import { Button } from "@/components/ui/Button";

export function BackButton() {
   const router = useRouter();

   function goBack() {
      // Si se entró directo a esta página no hay historial: ir al inicio.
      if (window.history.length > 1) {
         router.back();
      } else {
         router.push("/");
      }
   }

   return (
      <Button onClick={goBack} className="w-28 justify-between font-light">
         <MoveLeft className="size-5" aria-hidden="true" />
         Back
      </Button>
   );
}
