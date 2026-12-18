import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BackButton } from "@/components/BackButton";
import { CountryDetail } from "@/components/CountryDetail";
import {
   CountryApiError,
   findBorders,
   findCountry,
   type Country,
} from "@/lib/countries";

interface DescriptionProps {
   params: Promise<{ code: string }>;
}

// Solo códigos ISO de 2 o 3 letras.
const isValidCode = (code: string) => /^[a-z]{2,3}$/i.test(code);

export async function generateMetadata({
   params,
}: DescriptionProps): Promise<Metadata> {
   const { code } = await params;
   if (!isValidCode(code)) return {};
   try {
      // Misma petición que la página: Next la reutiliza, no se repite.
      const country = await findCountry(code);
      return country ? { title: country.names.common } : {};
   } catch {
      return {};
   }
}

export default async function DescriptionPage({ params }: DescriptionProps) {
   const { code } = await params;
   if (!isValidCode(code)) notFound();

   let country: Country | undefined;
   let error = "";
   try {
      country = await findCountry(code);
   } catch (err) {
      error =
         err instanceof CountryApiError
            ? err.message
            : "Ocurrió un error inesperado.";
   }
   if (!error && !country) notFound();

   // Si fallan las fronteras se muestra igual el país.
   let borders: Country[] = [];
   if (country?.borders?.length) {
      borders = await findBorders(country.codes.alpha_3).catch(() => []);
   }

   return (
      <main className="mx-auto max-w-310 px-5 py-10">
         <div className="mb-10">
            <BackButton />
         </div>
         {country ? (
            <CountryDetail country={country} borders={borders} />
         ) : (
            <p role="alert" className="py-16 text-center text-lg">
               {error}
            </p>
         )}
      </main>
   );
}
