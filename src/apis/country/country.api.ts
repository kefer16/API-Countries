import axios, { AxiosError } from "axios";
import { EnvConfig } from "../../configs/env.config";
import {
   ApiResponseDto,
   CountryDto,
   CountryListDto,
} from "./dto/Country.dto";

// Campos que se piden en cada caso (response_fields reduce mucho la respuesta).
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

// El plan gratis tiene un cupo mensual de peticiones: se guarda cada
// respuesta en memoria un rato para no repetir la misma petición.
const CACHE_TTL_MS = 60 * 60 * 1000;
const cache = new Map<string, { expires: number; data: ApiResponseDto }>();

export class CountryApiError extends Error {}

function errorMessage(error: unknown): string {
   const status = (error as AxiosError)?.response?.status;
   if (!EnvConfig.api_key || status === 401) {
      return "Falta la API key de restcountries o no es válida (revisa .env.local).";
   }
   if (status === 403) {
      return "Se agotó el cupo mensual de la API de restcountries.";
   }
   if (status === 429) {
      return "Demasiadas peticiones seguidas. Espera unos segundos.";
   }
   if (!(error as AxiosError)?.response) {
      return "No se pudo conectar con la API (¿está este dominio permitido en la API key?).";
   }
   return "Ocurrió un error al consultar la API de países.";
}

async function get(path: string, params: Record<string, string>) {
   const query = new URLSearchParams(params).toString();
   const url = `${EnvConfig.url_api}${path}?${query}`;

   const cached = cache.get(url);
   if (cached && cached.expires > Date.now()) {
      return cached.data;
   }

   try {
      const response = await axios.get<ApiResponseDto>(url, {
         headers: { Authorization: `Bearer ${EnvConfig.api_key}` },
      });
      cache.set(url, {
         expires: Date.now() + CACHE_TTL_MS,
         data: response.data,
      });
      return response.data;
   } catch (error) {
      throw new CountryApiError(errorMessage(error));
   }
}

export class CountryApi {
   // Lista paginada, filtrada por región y por nombre en el servidor.
   async listCountries(
      region: string,
      search: string,
      limit: number,
      page: number
   ): Promise<CountryListDto> {
      const params: Record<string, string> = {
         limit: String(limit),
         offset: String((page - 1) * limit),
         response_fields: LIST_FIELDS,
      };
      if (region) params.region = region;
      if (search.trim()) params["names.common"] = search.trim();

      const response = await get("", params);
      return {
         countries: response.data.objects,
         total: response.data.meta.total,
      };
   }

   // Un país por su código ISO de 2 o 3 letras.
   async findCountry(code: string): Promise<CountryDto | undefined> {
      const property =
         code.length === 2 ? "codes.alpha_2" : "codes.alpha_3";
      const response = await get(
         `/${property}/${encodeURIComponent(code)}`,
         { response_fields: DETAIL_FIELDS }
      );
      return response.data.objects[0];
   }

   // Países que comparten frontera con el país indicado (código alpha-3).
   async findBorders(alpha3: string): Promise<CountryDto[]> {
      const response = await get(`/borders/${encodeURIComponent(alpha3)}`, {
         limit: "100",
         response_fields: BORDER_FIELDS,
      });
      return response.data.objects;
   }
}
