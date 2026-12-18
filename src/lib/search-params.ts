// Parámetros de la URL de la página principal, compartidos entre servidor
// y navegador: ?q=texto&region=europe&orden=poblacion&pagina=2

export const PAGE_SIZE = 12;
export const MAX_SEARCH_LENGTH = 60;
export const RESULTS_ID = "resultados";

export const REGIONS = [
   { value: "all", label: "Todas", apiName: "" },
   { value: "africa", label: "África", apiName: "Africa" },
   { value: "americas", label: "América", apiName: "Americas" },
   { value: "asia", label: "Asia", apiName: "Asia" },
   { value: "europe", label: "Europa", apiName: "Europe" },
   { value: "oceania", label: "Oceanía", apiName: "Oceania" },
   { value: "antarctic", label: "Antártida", apiName: "Antarctic" },
] as const;

export const SORTS = [
   { value: "nombre", label: "Nombre (A-Z)" },
   { value: "poblacion", label: "Más población" },
   { value: "superficie", label: "Más superficie" },
] as const;

export type RegionValue = (typeof REGIONS)[number]["value"];
export type SortValue = (typeof SORTS)[number]["value"];

export interface HomeQuery {
   search: string;
   region: RegionValue;
   sort: SortValue;
   page: number;
}

type RawParams = Record<string, string | string[] | undefined>;

function first(value: string | string[] | undefined): string {
   return (Array.isArray(value) ? value[0] : value) ?? "";
}

// Valida lo que llega en la URL: valores conocidos, texto acotado, página >= 1.
export function parseHomeQuery(params: RawParams): HomeQuery {
   const regionParam = first(params.region);
   const sortParam = first(params.orden);
   const page = Number(first(params.pagina));
   return {
      search: first(params.q).trim().slice(0, MAX_SEARCH_LENGTH),
      region: REGIONS.find((r) => r.value === regionParam)?.value ?? "all",
      sort: SORTS.find((s) => s.value === sortParam)?.value ?? "nombre",
      page: Number.isInteger(page) && page > 0 ? page : 1,
   };
}

export function regionApiName(region: RegionValue): string {
   return REGIONS.find((r) => r.value === region)?.apiName ?? "";
}

// Arma la URL omitiendo los valores por defecto. Con `toResults` salta a la
// sección de resultados (útil al cambiar de página).
export function homeHref(
   { search, region, sort, page }: Partial<HomeQuery>,
   { toResults = false }: { toResults?: boolean } = {}
): string {
   const params = new URLSearchParams();
   if (search) params.set("q", search);
   if (region && region !== "all") params.set("region", region);
   if (sort && sort !== "nombre") params.set("orden", sort);
   if (page && page > 1) params.set("pagina", String(page));
   const query = params.toString();
   return `/${query ? `?${query}` : ""}${toResults ? `#${RESULTS_ID}` : ""}`;
}
