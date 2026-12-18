// Acceso a la API v5 de restcountries. Solo se ejecuta en el servidor:
// "server-only" hace fallar el build si algún componente del navegador lo
// importa, así la API key nunca termina en el JavaScript del cliente.
import "server-only";

const API_URL =
   process.env.RESTCOUNTRIES_API_URL ??
   "https://api.restcountries.com/countries/v5";
const API_KEY = process.env.RESTCOUNTRIES_API_KEY ?? "";

// Next guarda cada respuesta en su caché de datos durante este tiempo y la
// comparte entre todos los visitantes (los términos permiten hasta 3 días).
const REVALIDATE_SECONDS = 60 * 60;

export interface Country {
   names: {
      common: string;
      native?: Record<string, { common: string; official?: string }>;
   };
   codes: { alpha_2: string; alpha_3: string };
   flag?: { url_png?: string; url_svg?: string; description?: string };
   population?: number;
   region?: string;
   subregion?: string;
   capitals?: { name: string }[];
   tlds?: string[];
   currencies?: { code: string; name: string; symbol?: string }[];
   languages?: { name: string; native_name?: string }[];
   borders?: string[];
}

interface ApiResponse {
   data: { objects: Country[]; meta: { total: number } };
}

interface ApiErrorBody {
   errors?: { message?: string; code?: string }[];
}

export class CountryApiError extends Error {}

const LIST_FIELDS = [
   "names.common",
   "codes.alpha_3",
   "flag.url_png",
   "population",
   "region",
   "capitals",
].join(",");

const DETAIL_FIELDS = [
   "names.common",
   "names.native",
   "codes.alpha_2",
   "codes.alpha_3",
   "flag.url_svg",
   "flag.description",
   "population",
   "region",
   "subregion",
   "capitals",
   "tlds",
   "currencies",
   "languages",
   "borders",
].join(",");

const BORDER_FIELDS = ["names.common", "codes.alpha_3"].join(",");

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

async function get(
   path: string,
   params: Record<string, string>
): Promise<ApiResponse> {
   if (!API_KEY) {
      throw new CountryApiError(
         "Falta la API key de restcountries (RESTCOUNTRIES_API_KEY en .env.local)."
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
      const body = (await response.json().catch(() => null)) as ApiErrorBody | null;
      throw new CountryApiError(errorMessage(response.status, body));
   }
   return response.json();
}

// Lista paginada, filtrada por región y por nombre en la API.
export async function listCountries(options: {
   region?: string;
   search?: string;
   limit: number;
   page: number;
}): Promise<{ countries: Country[]; total: number }> {
   const params: Record<string, string> = {
      limit: String(options.limit),
      offset: String((options.page - 1) * options.limit),
      response_fields: LIST_FIELDS,
   };
   if (options.region) params.region = options.region;
   if (options.search) params["names.common"] = options.search;

   const response = await get("", params);
   return {
      countries: response.data.objects,
      total: response.data.meta.total,
   };
}

// Un país por su código ISO de 2 o 3 letras.
export async function findCountry(code: string): Promise<Country | undefined> {
   const property = code.length === 2 ? "codes.alpha_2" : "codes.alpha_3";
   const response = await get(`/${property}/${encodeURIComponent(code)}`, {
      response_fields: DETAIL_FIELDS,
   });
   return response.data.objects[0];
}

// Países que comparten frontera con el país indicado (código alpha-3).
export async function findBorders(alpha3: string): Promise<Country[]> {
   const response = await get(`/borders/${encodeURIComponent(alpha3)}`, {
      limit: "100",
      response_fields: BORDER_FIELDS,
   });
   return response.data.objects;
}
