// Forma (parcial) de un país en la API v5 de restcountries.
// Solo se declaran los campos que pide la app con response_fields.

export interface CountryNameDto {
   common: string;
   official?: string;
}

export interface CountryDto {
   names: {
      common: string;
      native?: Record<string, CountryNameDto>;
   };
   codes: {
      alpha_2: string;
      alpha_3: string;
   };
   flag?: {
      url_png?: string;
      url_svg?: string;
      description?: string;
   };
   population?: number;
   region?: string;
   subregion?: string;
   capitals?: { name: string }[];
   tlds?: string[];
   currencies?: { code: string; name: string; symbol?: string }[];
   languages?: { name: string; native_name?: string }[];
   borders?: string[];
}

export interface CountryListDto {
   countries: CountryDto[];
   total: number;
}

// Respuesta cruda de la API: { data: { objects, meta } }
export interface ApiResponseDto {
   data: {
      objects: CountryDto[];
      meta: { total: number };
   };
}
