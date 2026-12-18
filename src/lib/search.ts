import type { CountrySummary } from "@/lib/countries";
import { countryName } from "@/lib/format";
import type { HomeQuery } from "@/lib/search-params";
import { regionApiName } from "@/lib/search-params";

// Minúsculas y sin tildes: "Perú" y "peru" se consideran iguales.
export function normalize(text: string): string {
   return text
      .normalize("NFD")
      .replace(/\p{Diacritic}/gu, "")
      .toLowerCase()
      .trim();
}

// Nombres por los que se puede encontrar un país: español, inglés,
// oficial, nativos, alternativos y códigos ISO.
function searchableNames(country: CountrySummary): string[] {
   const { names, codes } = country;
   return [
      countryName(country),
      names.common,
      names.translations?.spa?.official,
      names.official,
      ...(names.alternates ?? []),
      ...Object.values(names.native ?? {}).flatMap((n) => [
         n.common,
         n.official,
      ]),
      codes.alpha_2,
      codes.alpha_3,
   ]
      .filter((name): name is string => Boolean(name))
      .map(normalize);
}

// 0 = coincide exacto, 1 = empieza igual, 2 = alguna palabra empieza igual,
// 3 = lo contiene en cualquier parte. undefined = no coincide.
function matchRank(country: CountrySummary, term: string): number | undefined {
   let best: number | undefined;
   for (const name of searchableNames(country)) {
      let rank: number | undefined;
      if (name === term) rank = 0;
      else if (name.startsWith(term)) rank = 1;
      else if (name.split(/[\s\-'(),]+/).some((w) => w.startsWith(term)))
         rank = 2;
      else if (term.length >= 4 && name.includes(term)) rank = 3;
      if (rank !== undefined && (best === undefined || rank < best)) {
         best = rank;
         if (best === 0) break;
      }
   }
   return best;
}

const collator = new Intl.Collator("es", { sensitivity: "base" });

export function filterCountries(
   catalog: CountrySummary[],
   query: Pick<HomeQuery, "search" | "region" | "sort">
): CountrySummary[] {
   const region = regionApiName(query.region);
   const term = normalize(query.search);

   const matches = catalog
      .filter((country) => !region || country.region === region)
      .map((country) => ({
         country,
         rank: term ? matchRank(country, term) : 0,
      }))
      .filter(
         (item): item is { country: CountrySummary; rank: number } =>
            item.rank !== undefined
      );

   const bySort = (a: CountrySummary, b: CountrySummary) => {
      if (query.sort === "poblacion") {
         return (b.population ?? 0) - (a.population ?? 0);
      }
      if (query.sort === "superficie") {
         return (b.area?.kilometers ?? 0) - (a.area?.kilometers ?? 0);
      }
      return collator.compare(countryName(a), countryName(b));
   };

   // Con búsqueda, primero los que más se parecen; luego el orden elegido.
   return matches
      .sort((a, b) => a.rank - b.rank || bySort(a.country, b.country))
      .map((item) => item.country);
}

export function randomCountry(
   catalog: CountrySummary[]
): CountrySummary | undefined {
   const withPage = catalog.filter((c) => c.codes.alpha_3);
   return withPage[Math.floor(Math.random() * withPage.length)];
}
