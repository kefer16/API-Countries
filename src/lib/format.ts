// Textos y formatos en español para los datos de la API (que vienen en inglés).
import type { CountrySummary } from "@/lib/countries";

const LOCALE = "es";

export function countryName(country: Pick<CountrySummary, "names">): string {
   return country.names.translations?.spa?.common || country.names.common;
}

export function officialName(country: Pick<CountrySummary, "names">): string {
   return (
      country.names.translations?.spa?.official ||
      country.names.official ||
      countryName(country)
   );
}

export function formatNumber(value: number | undefined): string {
   return value == null ? "—" : value.toLocaleString(LOCALE);
}

// 49.935.642 -> "49,9 millones"
export function formatCompact(value: number | undefined): string {
   if (value == null) return "—";
   if (value >= 1_000_000_000) {
      return `${(value / 1_000_000_000).toLocaleString(LOCALE, { maximumFractionDigits: 1 })} mil millones`;
   }
   if (value >= 1_000_000) {
      return `${(value / 1_000_000).toLocaleString(LOCALE, { maximumFractionDigits: 1 })} millones`;
   }
   return value.toLocaleString(LOCALE);
}

export function formatArea(km2: number | undefined): string {
   return km2 == null ? "—" : `${km2.toLocaleString(LOCALE)} km²`;
}

export function capitalsText(country: Pick<CountrySummary, "capitals">): string {
   return (country.capitals ?? []).map((c) => c.name).join(", ");
}

const REGION_NAMES: Record<string, string> = {
   Africa: "África",
   Americas: "América",
   Asia: "Asia",
   Europe: "Europa",
   Oceania: "Oceanía",
   Antarctic: "Antártida",
};

export function regionName(region: string | undefined): string {
   return region ? (REGION_NAMES[region] ?? region) : "—";
}

const SUBREGION_NAMES: Record<string, string> = {
   "Australia and New Zealand": "Australia y Nueva Zelanda",
   Caribbean: "Caribe",
   "Central America": "Centroamérica",
   "Central Asia": "Asia Central",
   "Central Europe": "Europa Central",
   "Eastern Africa": "África Oriental",
   "Eastern Asia": "Asia Oriental",
   "Eastern Europe": "Europa del Este",
   Melanesia: "Melanesia",
   Micronesia: "Micronesia",
   "Middle Africa": "África Central",
   "North America": "Norteamérica",
   "Northern Africa": "África del Norte",
   "Northern Europe": "Europa del Norte",
   Polynesia: "Polinesia",
   "South America": "Sudamérica",
   "South-Eastern Asia": "Sudeste Asiático",
   "Southeast Europe": "Europa del Sudeste",
   "Southern Africa": "África Austral",
   "Southern Asia": "Asia del Sur",
   "Southern Europe": "Europa del Sur",
   "Western Africa": "África Occidental",
   "Western Asia": "Asia Occidental",
   "Western Europe": "Europa Occidental",
};

export function subregionName(subregion: string | undefined): string {
   return subregion ? (SUBREGION_NAMES[subregion] ?? subregion) : "—";
}

// Nombres de idiomas y monedas en español con la API Intl del motor.
const languageNames = new Intl.DisplayNames([LOCALE], { type: "language" });
const currencyNames = new Intl.DisplayNames([LOCALE], { type: "currency" });

function capitalize(text: string): string {
   return text.charAt(0).toUpperCase() + text.slice(1);
}

export function languageName(language: {
   name: string;
   bcp47?: string;
}): string {
   try {
      const name = language.bcp47 && languageNames.of(language.bcp47);
      if (name && name !== language.bcp47) return capitalize(name);
   } catch {
      // Código no reconocido: se usa el nombre en inglés.
   }
   return language.name;
}

export function currencyName(currency: { code: string; name: string }): string {
   try {
      const name = currencyNames.of(currency.code);
      if (name && name !== currency.code) return capitalize(name);
   } catch {
      // Código no reconocido: se usa el nombre en inglés.
   }
   return currency.name;
}

export function drivingSide(side: string | undefined): string | undefined {
   if (side === "right") return "Por la derecha";
   if (side === "left") return "Por la izquierda";
   return undefined;
}

const WEEK_DAYS: Record<string, string> = {
   monday: "Lunes",
   sunday: "Domingo",
   saturday: "Sábado",
   friday: "Viernes",
};

export function weekStart(day: string | undefined): string | undefined {
   return day ? (WEEK_DAYS[day] ?? day) : undefined;
}

export function unitsText(units?: {
   measurement_system?: string;
   temperature_scale?: string;
}): string | undefined {
   if (!units) return undefined;
   const system =
      units.measurement_system === "metric"
         ? "Sistema métrico"
         : units.measurement_system === "imperial"
           ? "Sistema imperial"
           : undefined;
   const temperature =
      units.temperature_scale === "Celsius"
         ? "°C"
         : units.temperature_scale === "Fahrenheit"
           ? "°F"
           : undefined;
   return [system, temperature].filter(Boolean).join(" · ") || undefined;
}

// Organizaciones a las que pertenece, con su nombre en español.
const MEMBERSHIPS: Record<string, string> = {
   un: "ONU",
   eu: "Unión Europea",
   eurozone: "Eurozona",
   schengen: "Espacio Schengen",
   nato: "OTAN",
   oecd: "OCDE",
   g7: "G7",
   g20: "G20",
   brics: "BRICS",
   opec: "OPEP",
   asean: "ASEAN",
   commonwealth: "Commonwealth",
   african_union: "Unión Africana",
   arab_league: "Liga Árabe",
};

export function membershipNames(
   memberships: Record<string, boolean> | undefined
): string[] {
   return Object.entries(memberships ?? {})
      .filter(([key, value]) => value && MEMBERSHIPS[key])
      .map(([key]) => MEMBERSHIPS[key]);
}

export function smallFlagUrl(url: string | undefined): string | undefined {
   // El CDN ofrece varios anchos: para miniaturas basta con 160 px.
   return url?.replace("/w640/", "/w160/");
}
