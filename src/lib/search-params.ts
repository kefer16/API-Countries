// Parámetros de la URL de la página principal (?regionid=&search=&page=),
// compartidos entre el servidor y el navegador.

export const PAGE_SIZE = 8;
const MAX_SEARCH_LENGTH = 60;

export const REGIONS = [
   { value: "all", label: "Filter by Region", apiName: "" },
   { value: "africa", label: "Africa", apiName: "Africa" },
   { value: "americas", label: "America", apiName: "Americas" },
   { value: "asia", label: "Asia", apiName: "Asia" },
   { value: "europe", label: "Europe", apiName: "Europe" },
   { value: "oceania", label: "Oceania", apiName: "Oceania" },
] as const;

export type RegionValue = (typeof REGIONS)[number]["value"];

export interface HomeQuery {
   region: RegionValue;
   search: string;
   page: number;
}

type RawParams = Record<string, string | string[] | undefined>;

function first(value: string | string[] | undefined): string {
   return (Array.isArray(value) ? value[0] : value) ?? "";
}

// Valida lo que llega en la URL: región conocida, texto acotado, página >= 1.
export function parseHomeQuery(params: RawParams): HomeQuery {
   const regionParam = first(params.regionid);
   const region =
      REGIONS.find((item) => item.value === regionParam)?.value ?? "all";
   const search = first(params.search).trim().slice(0, MAX_SEARCH_LENGTH);
   const page = Number(first(params.page));
   return {
      region,
      search,
      page: Number.isInteger(page) && page > 0 ? page : 1,
   };
}

export function regionApiName(region: RegionValue): string {
   return REGIONS.find((item) => item.value === region)?.apiName ?? "";
}

// Arma la URL omitiendo los valores por defecto.
export function homeHref({ region, search, page }: Partial<HomeQuery>): string {
   const params = new URLSearchParams();
   if (region && region !== "all") params.set("regionid", region);
   if (search) params.set("search", search);
   if (page && page > 1) params.set("page", String(page));
   const query = params.toString();
   return query ? `/?${query}` : "/";
}
