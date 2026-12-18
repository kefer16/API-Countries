import { SearchPanel } from "@/components/SearchPanel";
import { CountryCard } from "@/components/CountryCard";
import { EmptyState } from "@/components/EmptyState";
import { Pagination } from "@/components/Pagination";
import { CountryApiError, getCatalog } from "@/lib/countries";
import { filterCountries } from "@/lib/search";
import {
   PAGE_SIZE,
   REGIONS,
   RESULTS_ID,
   parseHomeQuery,
} from "@/lib/search-params";

interface HomeProps {
   searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function Home({ searchParams }: HomeProps) {
   const query = parseHomeQuery(await searchParams);

   let error = "";
   let catalogSize = 0;
   let results: Awaited<ReturnType<typeof getCatalog>> = [];
   try {
      const catalog = await getCatalog();
      catalogSize = catalog.length;
      results = filterCountries(catalog, query);
   } catch (err) {
      error =
         err instanceof CountryApiError
            ? err.message
            : "Ocurrió un error inesperado.";
   }

   const totalPages = Math.max(1, Math.ceil(results.length / PAGE_SIZE));
   const page = Math.min(query.page, totalPages);
   const pageResults = results.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
   const regionLabel = REGIONS.find((r) => r.value === query.region)?.label;

   const summary = query.search
      ? `${results.length.toLocaleString("es")} ${results.length === 1 ? "resultado" : "resultados"} para “${query.search}”`
      : `${results.length.toLocaleString("es")} países y territorios`;

   return (
      <main id="contenido" className="mx-auto flex max-w-6xl flex-col gap-10 px-4 py-10 sm:px-6 sm:py-14">
         <div className="flex flex-col gap-6">
            <div className="flex max-w-2xl flex-col gap-3">
               <h1 className="text-4xl font-extrabold tracking-tight text-balance sm:text-5xl">
                  ¿Qué país quieres conocer?
               </h1>
               <p className="text-lg text-pretty text-muted">
                  Busca entre {catalogSize || 250} países y territorios y descubre su
                  capital, idiomas, moneda, vecinos y qué tener en cuenta para visitarlo.
               </p>
            </div>
            <SearchPanel query={{ ...query, page }} />
         </div>

         <section aria-labelledby={RESULTS_ID} className="flex flex-col gap-6">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
               <h2 id={RESULTS_ID} tabIndex={-1} className="text-xl font-bold outline-none">
                  {error ? "Resultados" : summary}
               </h2>
               {!error && query.region !== "all" && (
                  <p className="text-sm text-muted">Región: {regionLabel}</p>
               )}
            </div>

            {/* Anuncia los cambios de resultados a lectores de pantalla. */}
            <p className="sr-only" aria-live="polite" aria-atomic="true">
               {error
                  ? ""
                  : `${summary}. Página ${page} de ${totalPages}.`}
            </p>

            {error ? (
               <p role="alert" className="rounded-2xl border border-border bg-surface p-6 text-center">
                  {error}
               </p>
            ) : pageResults.length === 0 ? (
               <EmptyState query={query} />
            ) : (
               <ul className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                  {pageResults.map((country) => (
                     <li key={country.codes.alpha_3 || country.names.common}>
                        <CountryCard country={country} />
                     </li>
                  ))}
               </ul>
            )}

            {!error && <Pagination query={{ ...query, page }} totalItems={results.length} />}
         </section>
      </main>
   );
}
