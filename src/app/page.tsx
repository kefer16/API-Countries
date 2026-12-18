import { Filter } from "@/components/Filter";
import { CountryCard } from "@/components/CountryCard";
import { Pagination } from "@/components/Pagination";
import { CountryApiError, listCountries, type Country } from "@/lib/countries";
import {
   PAGE_SIZE,
   parseHomeQuery,
   regionApiName,
} from "@/lib/search-params";

interface HomeProps {
   searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function Home({ searchParams }: HomeProps) {
   const query = parseHomeQuery(await searchParams);

   let countries: Country[] = [];
   let total = 0;
   let error = "";
   try {
      const result = await listCountries({
         region: regionApiName(query.region),
         search: query.search,
         limit: PAGE_SIZE,
         page: query.page,
      });
      countries = result.countries;
      total = result.total;
   } catch (err) {
      error =
         err instanceof CountryApiError
            ? err.message
            : "Ocurrió un error inesperado.";
   }

   return (
      <>
         <Filter region={query.region} search={query.search} />
         <main className="mx-auto max-w-310 px-5 py-8">
            {error ? (
               <p role="alert" className="py-16 text-center text-lg">
                  {error}
               </p>
            ) : countries.length === 0 ? (
               <p className="py-16 text-center text-2xl italic">
                  No country found, change filters
               </p>
            ) : (
               <ul className="grid grid-cols-1 gap-10 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                  {countries.map((country) => (
                     <li key={country.codes?.alpha_3 || country.names.common}>
                        <CountryCard country={country} />
                     </li>
                  ))}
               </ul>
            )}
            <Pagination
               query={query}
               totalPages={Math.ceil(total / PAGE_SIZE)}
            />
         </main>
      </>
   );
}
