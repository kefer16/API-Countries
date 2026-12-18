import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import {
   BookOpen,
   ChevronRight,
   Globe,
   Landmark,
   Map as MapIcon,
   MapPin,
   Mountain,
   Plane,
   Ruler,
   Shuffle,
   Users,
   UsersRound,
} from "lucide-react";
import { BackButton } from "@/components/BackButton";
import { CountryIntro, CountryIntroSkeleton } from "@/components/country/CountryIntro";
import { InfoCard, InfoList } from "@/components/country/InfoCard";
import { ExternalLink } from "@/components/country/ExternalLink";
import { NeighborList } from "@/components/country/NeighborList";
import { PlacesSection, PlacesSkeleton } from "@/components/country/PlacesSection";
import { StatTile } from "@/components/country/StatTile";
import { Badge } from "@/components/ui/Badge";
import { buttonClasses } from "@/components/ui/Button";
import {
   CountryApiError,
   findCountry,
   getCatalog,
   type CountryDetail,
   type CountrySummary,
} from "@/lib/countries";
import {
   capitalsText,
   countryName,
   currencyName,
   drivingSide,
   formatArea,
   formatCompact,
   formatNumber,
   languageName,
   membershipNames,
   officialName,
   regionName,
   subregionName,
   unitsText,
   weekStart,
} from "@/lib/format";
import { REGIONS, homeHref } from "@/lib/search-params";

interface CountryPageProps {
   params: Promise<{ code: string }>;
}

// Solo códigos ISO de 2 o 3 letras.
const isValidCode = (code: string) => /^[a-z]{2,3}$/i.test(code);

export async function generateMetadata({
   params,
}: CountryPageProps): Promise<Metadata> {
   const { code } = await params;
   if (!isValidCode(code)) return {};
   try {
      // Misma petición que la página: Next la reutiliza, no se repite.
      const country = await findCountry(code.toUpperCase());
      if (!country) return {};
      const name = countryName(country);
      return {
         title: name,
         description: `Qué conocer de ${name}: lugares que visitar, capital, idiomas, moneda, países vecinos y datos útiles para el viaje.`,
      };
   } catch {
      return {};
   }
}

const CONTINENTS: Record<string, string> = {
   Africa: "África",
   Antarctica: "Antártida",
   Asia: "Asia",
   Europe: "Europa",
   "North America": "América del Norte",
   "South America": "América del Sur",
   Oceania: "Oceanía",
};

function coordinatesText(coordinates: CountryDetail["coordinates"]) {
   const { lat, lng } = coordinates ?? {};
   if (lat == null || lng == null) return undefined;
   const latText = `${Math.abs(lat).toLocaleString("es")}° ${lat >= 0 ? "N" : "S"}`;
   const lngText = `${Math.abs(lng).toLocaleString("es")}° ${lng >= 0 ? "E" : "O"}`;
   return `${latText}, ${lngText}`;
}

function listText(values: string[] | undefined, max = 4): string | undefined {
   if (!values?.length) return undefined;
   if (values.length <= max) return values.join(", ");
   return `${values.slice(0, max).join(", ")} y ${values.length - max} más`;
}

export default async function CountryPage({ params }: CountryPageProps) {
   const { code } = await params;
   if (!isValidCode(code)) notFound();

   let country: CountryDetail | undefined;
   let catalog: CountrySummary[] = [];
   let error = "";
   try {
      [country, catalog] = await Promise.all([
         findCountry(code.toUpperCase()),
         // El catálogo ya está en caché: sirve para nombrar a los vecinos
         // sin pedir nada más a la API.
         getCatalog().catch(() => []),
      ]);
   } catch (err) {
      error =
         err instanceof CountryApiError
            ? err.message
            : "Ocurrió un error inesperado.";
   }
   if (!error && !country) notFound();

   if (!country) {
      return (
         <main id="contenido" className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
            <p role="alert" className="rounded-2xl border border-border bg-surface p-6 text-center">
               {error}
            </p>
         </main>
      );
   }

   const name = countryName(country);
   const official = officialName(country);
   const regionValue = REGIONS.find((r) => r.apiName === country.region)?.value;
   const capital = capitalsText(country);
   const area = country.area?.kilometers;
   const density =
      area && country.population ? Math.round(country.population / area) : undefined;
   const neighbors = (country.borders ?? [])
      .map((alpha3) => catalog.find((c) => c.codes.alpha_3 === alpha3))
      .filter((c): c is CountrySummary => Boolean(c))
      .sort((a, b) => countryName(a).localeCompare(countryName(b), "es"));
   const memberships = membershipNames(country.memberships);
   const links = country.links ?? {};
   const nativeNames = Object.values(country.names.native ?? {})
      .map((n) => n.common)
      .filter((n, i, all) => n && n !== name && all.indexOf(n) === i);
   const flagAltIsEnglish = Boolean(country.flag?.description);

   return (
      <main id="contenido" className="mx-auto flex max-w-6xl flex-col gap-8 px-4 py-8 sm:px-6 sm:py-10">
         {/* Ruta de navegación */}
         <nav aria-label="Ruta de navegación">
            <ol className="flex flex-wrap items-center gap-1 text-sm text-muted">
               <li>
                  <Link href="/" className="focus-ring rounded px-1 hover:text-fg hover:underline">
                     Inicio
                  </Link>
               </li>
               {regionValue && (
                  <li className="flex items-center gap-1">
                     <ChevronRight className="size-4" aria-hidden="true" />
                     <Link
                        href={homeHref({ region: regionValue })}
                        className="focus-ring rounded px-1 hover:text-fg hover:underline"
                     >
                        {regionName(country.region)}
                     </Link>
                  </li>
               )}
               <li className="flex items-center gap-1">
                  <ChevronRight className="size-4" aria-hidden="true" />
                  <span aria-current="page" className="px-1 font-semibold text-fg">
                     {name}
                  </span>
               </li>
            </ol>
         </nav>

         {/* Cabecera */}
         <header className="grid gap-8 lg:grid-cols-[1fr_minmax(0,420px)] lg:items-center">
            <div className="flex flex-col gap-4">
               <div className="flex flex-wrap gap-2">
                  <Badge tone="accent">{regionName(country.region)}</Badge>
                  {country.subregion && <Badge>{subregionName(country.subregion)}</Badge>}
               </div>
               <div className="flex flex-col gap-1">
                  <h1 className="text-4xl font-extrabold tracking-tight text-balance sm:text-5xl">
                     {name}
                  </h1>
                  {official !== name && <p className="text-lg text-muted">{official}</p>}
               </div>
               {country.descriptions?.short && (
                  <p className="max-w-2xl text-lg text-pretty" lang="en">
                     {country.descriptions.short}
                  </p>
               )}
               <div className="flex flex-wrap gap-2 pt-2">
                  {(links.open_street_maps || links.google_maps) && (
                     <ExternalLink
                        href={(links.google_maps || links.open_street_maps) as string}
                        variant="primary"
                        icon={<MapIcon className="size-4" aria-hidden="true" />}
                     >
                        Ver en el mapa
                     </ExternalLink>
                  )}
                  {links.wikipedia && (
                     <ExternalLink
                        href={links.wikipedia}
                        icon={<BookOpen className="size-4" aria-hidden="true" />}
                     >
                        Wikipedia <span className="sr-only">(en inglés)</span>
                     </ExternalLink>
                  )}
                  {links.official && (
                     <ExternalLink
                        href={links.official}
                        icon={<Landmark className="size-4" aria-hidden="true" />}
                     >
                        Sitio oficial
                     </ExternalLink>
                  )}
               </div>
            </div>

            <figure className="overflow-hidden rounded-2xl border border-border bg-surface-muted shadow-sm">
               {country.flag?.url_svg ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                     src={country.flag.url_svg}
                     alt={country.flag.description || `Bandera de ${name}`}
                     lang={flagAltIsEnglish ? "en" : undefined}
                     className="aspect-3/2 w-full object-cover"
                  />
               ) : (
                  <div className="flex aspect-3/2 items-center justify-center text-muted">
                     Bandera no disponible
                  </div>
               )}
            </figure>
         </header>

         {/* Datos clave */}
         <section aria-labelledby="datos-clave">
            <h2 id="datos-clave" className="sr-only">Datos clave</h2>
            <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
               <StatTile
                  icon={<MapPin className="size-4" />}
                  label={(country.capitals?.length ?? 0) > 1 ? "Capitales" : "Capital"}
                  value={capital || "Sin capital"}
               />
               <StatTile
                  icon={<Users className="size-4" />}
                  label="Población"
                  value={formatCompact(country.population)}
                  detail={`${formatNumber(country.population)} habitantes`}
               />
               <StatTile
                  icon={<Ruler className="size-4" />}
                  label="Superficie"
                  value={formatArea(area)}
               />
               <StatTile
                  icon={<UsersRound className="size-4" />}
                  label="Densidad"
                  value={density != null ? `${formatNumber(density)} hab./km²` : "—"}
               />
            </dl>
         </section>

         {/* Lugares que conocer (Wikimedia): se cargan aparte para no
             retrasar el resto de la ficha. */}
         {country.codes.alpha_3 && (
            <Suspense fallback={<PlacesSkeleton />}>
               <PlacesSection
                  alpha3={country.codes.alpha_3}
                  alpha2={country.codes.alpha_2}
                  countryName={name}
               />
            </Suspense>
         )}

         <div className="grid gap-5 lg:grid-cols-2">
            <InfoCard id="para-viajar" title="Para viajar" icon={<Plane className="size-5" />}>
               <InfoList
                  items={[
                     {
                        label: "Moneda",
                        value: country.currencies
                           ?.map((c) => `${currencyName(c)}${c.symbol ? ` (${c.symbol})` : ""}`)
                           .join(", "),
                     },
                     {
                        label: "Idiomas",
                        value: listText(country.languages?.map(languageName)),
                     },
                     { label: "Se conduce", value: drivingSide(country.cars?.driving_side) },
                     {
                        label: "Prefijo telefónico",
                        value: listText(country.calling_codes?.map((c) => `+${c}`), 3),
                     },
                     { label: "Huso horario", value: listText(country.timezones, 3) },
                     { label: "Dominio de internet", value: listText(country.tlds) },
                     { label: "Unidades", value: unitsText(country.units) },
                     { label: "La semana empieza el", value: weekStart(country.date?.start_of_week) },
                  ]}
               />
            </InfoCard>

            <InfoCard id="geografia" title="Geografía" icon={<Mountain className="size-5" />}>
               <InfoList
                  items={[
                     {
                        label: (country.continents?.length ?? 0) > 1 ? "Continentes" : "Continente",
                        value: listText(country.continents?.map((c) => CONTINENTS[c] ?? c)),
                     },
                     { label: "Subregión", value: subregionName(country.subregion) },
                     { label: "Superficie", value: formatArea(area) },
                     {
                        label: "Salida al mar",
                        value:
                           country.landlocked == null
                              ? undefined
                              : country.landlocked
                                ? "No, no tiene costa"
                                : "Sí",
                     },
                     { label: "Coordenadas", value: coordinatesText(country.coordinates) },
                     {
                        label: "Fronteras terrestres",
                        value:
                           neighbors.length === 0
                              ? "Ninguna"
                              : `${neighbors.length} ${neighbors.length === 1 ? "país" : "países"}`,
                     },
                  ]}
               />
            </InfoCard>

            <InfoCard id="sobre" title={`Sobre ${name}`} icon={<BookOpen className="size-5" />}>
               <Suspense fallback={<CountryIntroSkeleton />}>
                  <CountryIntro
                     alpha3={country.codes.alpha_3 ?? ""}
                     fallback={country.descriptions?.long}
                  />
               </Suspense>
            </InfoCard>

            <InfoCard id="gobierno" title="Gobierno y organizaciones" icon={<Landmark className="size-5" />}>
               <InfoList
                  items={[
                     { label: "Forma de gobierno", value: country.government_type, lang: "en" },
                     {
                        label: nativeNames.length > 1 ? "Nombres en sus idiomas" : "Nombre en su idioma",
                        value: listText(nativeNames, 3),
                     },
                  ]}
               />
               {memberships.length > 0 && (
                  <div className="flex flex-col gap-2">
                     <h3 className="text-sm text-muted">Forma parte de</h3>
                     <ul className="flex flex-wrap gap-2">
                        {memberships.map((m) => (
                           <li key={m}>
                              <Badge tone="accent">{m}</Badge>
                           </li>
                        ))}
                     </ul>
                  </div>
               )}
            </InfoCard>
         </div>

         <InfoCard id="vecinos" title="Países vecinos" icon={<Globe className="size-5" />}>
            {neighbors.length > 0 ? (
               <NeighborList neighbors={neighbors} />
            ) : (
               <p className="text-muted">
                  {name} no comparte fronteras terrestres con otros países.
               </p>
            )}
         </InfoCard>

         <div className="flex flex-col gap-3 rounded-2xl bg-accent-soft p-6 sm:flex-row sm:items-center sm:justify-between">
            <p className="font-semibold text-accent-soft-fg">¿Quieres seguir explorando?</p>
            <div className="flex flex-wrap gap-2">
               <BackButton />
               <a href="/aleatorio" className={buttonClasses({ variant: "primary" })}>
                  <Shuffle className="size-4" aria-hidden="true" />
                  Otro país al azar
               </a>
            </div>
         </div>
      </main>
   );
}
