// Acceso a la API v5 de restcountries. Solo se ejecuta en el servidor:
// "server-only" hace fallar el build si algún componente del navegador lo
// importa, así la API key nunca termina en el JavaScript del cliente.
import "server-only";
import { cache } from "react";

const API_URL =
   process.env.RESTCOUNTRIES_API_URL ??
   "https://api.restcountries.com/countries/v5";
const API_KEY = process.env.RESTCOUNTRIES_API_KEY ?? "";

// Next guarda cada respuesta en su caché de datos durante este tiempo y la
// comparte entre todos los visitantes (los términos permiten hasta 3 días).
const REVALIDATE_SECONDS = 60 * 60;
const PAGE_LIMIT = 100; // máximo del plan gratis

type NameForms = { common: string; official?: string };

// Lo necesario para listar, buscar y mostrar tarjetas y vecinos.
export interface CountrySummary {
   names: {
      common: string;
      official?: string;
      alternates?: string[];
      native?: Record<string, NameForms>;
      translations?: { spa?: NameForms };
   };
   codes: { alpha_2?: string; alpha_3?: string };
   flag?: { url_png?: string };
   population?: number;
   region?: string;
   subregion?: string;
   capitals?: { name: string }[];
   area?: { kilometers?: number };
}

// Ficha completa de un país.
export interface CountryDetail extends CountrySummary {
   flag?: { url_png?: string; url_svg?: string; description?: string };
   descriptions?: { short?: string; long?: string };
   continents?: string[];
   landlocked?: boolean;
   borders?: string[];
   coordinates?: { lat?: number; lng?: number };
   timezones?: string[];
   currencies?: { code: string; name: string; symbol?: string }[];
   languages?: { name: string; native_name?: string; bcp47?: string }[];
   calling_codes?: string[];
   tlds?: string[];
   cars?: { driving_side?: string };
   units?: { measurement_system?: string; temperature_scale?: string };
   date?: { start_of_week?: string };
   memberships?: Record<string, boolean>;
   government_type?: string;
   links?: {
      wikipedia?: string;
      google_maps?: string;
      open_street_maps?: string;
      official?: string;
   };
}

interface ApiResponse<T> {
   data: { objects: T[]; meta: { total: number; more?: boolean } };
}

interface ApiErrorBody {
   errors?: { message?: string; code?: string }[];
}

export class CountryApiError extends Error {}

const SUMMARY_FIELDS = [
   "names.common",
   "names.official",
   "names.alternates",
   "names.native",
   "names.translations.spa",
   "codes.alpha_2",
   "codes.alpha_3",
   "flag.url_png",
   "population",
   "region",
   "subregion",
   "capitals",
   "area.kilometers",
].join(",");

const DETAIL_FIELDS = [
   SUMMARY_FIELDS,
   "flag.url_svg",
   "flag.description",
   "descriptions",
   "continents",
   "landlocked",
   "borders",
   "coordinates",
   "timezones",
   "currencies",
   "languages",
   "calling_codes",
   "tlds",
   "cars.driving_side",
   "units",
   "date.start_of_week",
   "memberships",
   "government_type",
   "links",
].join(",");

function errorMessage(status: number, body: ApiErrorBody | null): string {
   const code = body?.errors?.[0]?.code;
   if (status === 401) {
      return "La API key de restcountries no es válida (revisa RESTCOUNTRIES_API_KEY en .env.local).";
   }
   if (code === "general.origin_not_allowed") {
      return "La API key no permite este origen. Revísala en restcountries.com/api-keys.";
   }
   if (status === 403) {
      return "Se agotó el cupo mensual de la API de restcountries.";
   }
   if (status === 429) {
      return "Demasiadas peticiones seguidas. Espera unos segundos.";
   }
   return "Ocurrió un error al consultar la API de países.";
}

async function get<T>(
   path: string,
   params: Record<string, string>
): Promise<ApiResponse<T>> {
   if (!API_KEY) {
      throw new CountryApiError(
         "Falta la API key de restcountries. Configura RESTCOUNTRIES_API_KEY en .env.local o, si la web está publicada, en las variables de entorno del hosting."
      );
   }

   const url = `${API_URL}${path}?${new URLSearchParams(params)}`;
   let response: Response;
   try {
      response = await fetch(url, {
         headers: { Authorization: `Bearer ${API_KEY}` },
         next: { revalidate: REVALIDATE_SECONDS },
      });
   } catch {
      throw new CountryApiError("No se pudo conectar con la API de países.");
   }

   if (!response.ok) {
      const body = (await response
         .json()
         .catch(() => null)) as ApiErrorBody | null;
      throw new CountryApiError(errorMessage(response.status, body));
   }
   return response.json();
}

// Todos los países (unos 250) en páginas de 100. Con la caché de Next son
// como máximo 3 peticiones por hora para toda la web, y así la búsqueda y
// los filtros funcionan en el servidor sin gastar más cupo.
export const getCatalog = cache(async (): Promise<CountrySummary[]> => {
   const countries: CountrySummary[] = [];
   for (let offset = 0; ; offset += PAGE_LIMIT) {
      const response = await get<CountrySummary>("", {
         limit: String(PAGE_LIMIT),
         offset: String(offset),
         response_fields: SUMMARY_FIELDS,
      });
      countries.push(...response.data.objects);
      const { total, more } = response.data.meta;
      if (!more || countries.length >= total || offset > 1000) break;
   }
   return countries;
});

// Ficha de un país por su código ISO de 2 o 3 letras.
export const findCountry = cache(
   async (code: string): Promise<CountryDetail | undefined> => {
      const property = code.length === 2 ? "codes.alpha_2" : "codes.alpha_3";
      const response = await get<CountryDetail>(
         `/${property}/${encodeURIComponent(code)}`,
         { response_fields: DETAIL_FIELDS }
      );
      return response.data.objects[0];
   }
);
