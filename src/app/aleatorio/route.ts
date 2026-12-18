import { NextResponse } from "next/server";
import { getCatalog } from "@/lib/countries";
import { randomCountry } from "@/lib/search";

// "Sorpréndeme": redirige a la ficha de un país al azar.
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
   try {
      const country = randomCountry(await getCatalog());
      if (country?.codes.alpha_3) {
         return NextResponse.redirect(
            new URL(`/pais/${country.codes.alpha_3}`, request.url),
            { headers: { "Cache-Control": "no-store" } }
         );
      }
   } catch {
      // Si la API falla se vuelve al inicio, donde se muestra el error.
   }
   return NextResponse.redirect(new URL("/", request.url));
}
