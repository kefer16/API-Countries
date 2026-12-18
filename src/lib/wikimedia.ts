import "server-only";
import { cache } from "react";

// Lugares, fotos y textos en español de cada país, tomados de Wikimedia:
// - Wikidata: qué lugares tiene el país (sitios UNESCO u otros destacados).
// - Wikipedia en español: la introducción del país y un resumen de cada lugar.
// - Wikimedia Commons: la foto de cada lugar, con su autor y licencia.
// Son servicios gratuitos y sin API key. Las respuestas se guardan un día.

const USER_AGENT = "PaisesDelMundo/1.0 (sitio educativo hecho con Next.js)";
const REVALIDATE_SECONDS = 60 * 60 * 24;
const TIMEOUT_MS = 12_000;
const MAX_PLACES = 18;
// Si un país tiene menos sitios UNESCO, se completa con otros lugares.
const MIN_PLACES = 4;
const PHOTO_WIDTH = 640;

export interface PlacePhoto {
   src: string;
   pageUrl: string;
   artist?: string;
   license?: string;
}

export interface Place {
   id: string;
   name: string;
   summary?: string;
   // Idioma del resumen cuando no es español.
   summaryLang?: string;
   articleUrl?: string;
   photo?: PlacePhoto;
   unesco: boolean;
}

export interface CountryPlaces {
   places: Place[];
   // Cuántos sitios Patrimonio de la Humanidad tiene el país en total.
   unescoTotal: number;
}

export interface CountryIntro {
   text: string;
   url: string;
}

type Binding = Record<string, { value: string; "xml:lang"?: string } | undefined>;

async function getJson<T>(url: string): Promise<T> {
   const response = await fetch(url, {
      headers: { "User-Agent": USER_AGENT, Accept: "application/json" },
      next: { revalidate: REVALIDATE_SECONDS },
      signal: AbortSignal.timeout(TIMEOUT_MS),
   });
   if (!response.ok) {
      throw new Error(`Wikimedia respondió ${response.status}`);
   }
   return response.json() as Promise<T>;
}

async function sparql(query: string): Promise<Binding[]> {
   const url = `https://query.wikidata.org/sparql?format=json&query=${encodeURIComponent(query)}`;
   const data = await getJson<{ results: { bindings: Binding[] } }>(url);
   return data.results.bindings;
}

// El código va dentro de la consulta: solo se aceptan 3 letras mayúsculas.
const isAlpha3 = (code: string) => /^[A-Z]{3}$/.test(code);

const LABELS = 'SERVICE wikibase:label { bd:serviceParam wikibase:language "es,mul,en". }';
const ES_ARTICLE =
   "OPTIONAL { ?article schema:about ?site; schema:isPartOf <https://es.wikipedia.org/>. }";

// Sitios Patrimonio de la Humanidad (tienen ID de la UNESCO).
const unescoQuery = (alpha3: string) => `
SELECT ?site ?siteLabel ?siteDescription ?image ?whs ?article ?links WHERE {
   ?country wdt:P298 "${alpha3}".
   ?site wdt:P757 ?whs; wdt:P17 ?country; wikibase:sitelinks ?links.
   FILTER(!CONTAINS(?whs, "-"))
   OPTIONAL { ?site wdt:P18 ?image. }
   ${ES_ARTICLE}
   ${LABELS}
} ORDER BY DESC(?links)`;

// Qué tan conocido es cada sitio: cuántas Wikipedias hablan de él o de sus
// partes. Hace falta porque a veces lo famoso es una parte: "Machu Picchu"
// es parte del sitio UNESCO "Santuario histórico de Machu Picchu".
const partsPopularityQuery = (ids: string[]) => `
SELECT ?site (MAX(?partLinks) AS ?links) WHERE {
   VALUES ?site { ${ids.map((id) => `wd:${id}`).join(" ")} }
   { ?part wdt:P361 ?site } UNION { ?site wdt:P527 ?part }
   ?part wikibase:sitelinks ?partLinks.
} GROUP BY ?site`;

// Para países con pocos sitios UNESCO: atracciones, parques, islas, museos,
// templos, montañas… que estén solo en ese país y tengan foto.
const PLACE_TYPES = [
   "Q570116", // atracción turística
   "Q46169", // parque nacional
   "Q473972", // área protegida
   "Q23442", // isla
   "Q42523", // atolón
   "Q40080", // playa
   "Q33506", // museo
   "Q207694", // museo de arte
   "Q23413", // castillo
   "Q16560", // palacio
   "Q2977", // catedral
   "Q16970", // iglesia
   "Q44539", // templo
   "Q32815", // mezquita
   "Q8502", // montaña
   "Q23397", // lago
   "Q34038", // cascada
   "Q2319498", // monumento emblemático
   "Q4989906", // monumento
   "Q1107656", // jardín
   "Q22698", // parque
   "Q11303", // rascacielos
   "Q12280", // puente
   "Q35509", // cueva
   "Q515", // ciudad
   "Q5119", // capital
   "Q839954", // sitio arqueológico
   "Q2065736", // bien cultural
];

const otherPlacesQuery = (alpha3: string) => `
SELECT ?site ?siteLabel ?siteDescription ?image ?article WHERE {
   ?country wdt:P298 "${alpha3}".
   VALUES ?type { ${PLACE_TYPES.map((t) => `wd:${t}`).join(" ")} }
   ?site wdt:P31 ?type; wdt:P17 ?country; wdt:P18 ?image; wikibase:sitelinks ?links.
   FILTER NOT EXISTS { ?site wdt:P17 ?other. FILTER(?other != ?country) }
   ${ES_ARTICLE}
   ${LABELS}
} ORDER BY DESC(?links) LIMIT 40`;

const countryArticleQuery = (alpha3: string) => `
SELECT ?article WHERE {
   ?site wdt:P298 "${alpha3}"; wikibase:sitelinks ?links.
   ?article schema:about ?site; schema:isPartOf <https://es.wikipedia.org/>.
} ORDER BY DESC(?links) LIMIT 1`;

interface RawPlace {
   id: string;
   name: string;
   description?: string;
   descriptionLang?: string;
   file?: string;
   article?: string;
   unesco: boolean;
}

// "http://commons.wikimedia.org/wiki/Special:FilePath/Machu%20Picchu.jpg"
// -> "Machu Picchu.jpg"
function fileName(url: string | undefined): string | undefined {
   if (!url) return undefined;
   const last = url.split("/Special:FilePath/")[1];
   return last ? decodeURIComponent(last) : undefined;
}

// "https://es.wikipedia.org/wiki/Chan_Chan" -> "Chan Chan"
function articleTitle(url: string): string {
   return decodeURIComponent(url.split("/wiki/")[1] ?? "").replace(/_/g, " ");
}

function toPlaces(rows: Binding[], unesco: boolean): RawPlace[] {
   const places = new Map<string, RawPlace>();
   const seenSites = new Set<string>();
   for (const row of rows) {
      const id = row.site?.value;
      const name = row.siteLabel?.value;
      if (!id || !name || places.has(id)) continue;
      // Sin nombre en ningún idioma: Wikidata devuelve el identificador.
      if (/^Q\d+$/.test(name)) continue;
      if (unesco) {
         // Varias entradas pueden ser el mismo sitio UNESCO (por ejemplo
         // "Cusco" y "Centro histórico del Cusco"): se deja la más conocida.
         const site = row.whs?.value.match(/^\d+/)?.[0];
         if (!site || seenSites.has(site)) continue;
         seenSites.add(site);
      }
      places.set(id, {
         id,
         name: name.charAt(0).toUpperCase() + name.slice(1),
         description: row.siteDescription?.value,
         descriptionLang: row.siteDescription?.["xml:lang"],
         file: fileName(row.image?.value),
         article: row.article?.value,
         unesco,
      });
   }
   return [...places.values()];
}

// Ordena las filas de los sitios UNESCO de más a menos conocidos.
async function sortByPopularity(rows: Binding[]): Promise<Binding[]> {
   const score = new Map<string, number>();
   for (const row of rows) {
      const id = row.site?.value;
      if (!id) continue;
      score.set(id, Math.max(score.get(id) ?? 0, Number(row.links?.value ?? 0)));
   }
   const ids = [...score.keys()]
      .map((url) => url.split("/").pop() ?? "")
      .filter((id) => /^Q\d+$/.test(id));
   if (ids.length > 0) {
      const parts = await sparql(partsPopularityQuery(ids)).catch(() => []);
      for (const row of parts) {
         const id = row.site?.value;
         if (id) score.set(id, Math.max(score.get(id) ?? 0, Number(row.links?.value ?? 0)));
      }
   }
   const value = (row: Binding) => score.get(row.site?.value ?? "") ?? 0;
   return [...rows].sort((a, b) => value(b) - value(a));
}

// Quita de los textos de Wikipedia lo que estorba en un resumen corto:
// caracteres invisibles, pronunciaciones y otros paréntesis.
function cleanSummary(text: string): string {
   let result = text.replace(/[\u200B-\u200D\uFEFF]/g, "").split("\n")[0];
   let previous;
   do {
      previous = result;
      result = result.replace(/\s*\([^()]*\)/g, "");
   } while (result !== previous);
   return result.replace(/\s+([,.;:])/g, "$1").replace(/\s+/g, " ").trim();
}

function stripHtml(html: string): string {
   return html
      .replace(/<[^>]*>/g, " ")
      .replace(/&amp;/g, "&")
      .replace(/&quot;/g, '"')
      .replace(/&#0?39;/g, "'")
      .replace(/&nbsp;/g, " ")
      .replace(/&lt;/g, "<")
      .replace(/&gt;/g, ">")
      .replace(/\s+/g, " ")
      .trim();
}

interface QueryResponse<Page> {
   query?: {
      normalized?: { from: string; to: string }[];
      redirects?: { from: string; to: string }[];
      pages?: Page[];
   };
}

// Sigue las normalizaciones y redirecciones de la API de MediaWiki para
// saber qué página corresponde a cada título pedido.
function resolveTitle(title: string, query: QueryResponse<unknown>["query"]): string {
   let current = title;
   for (const step of [...(query?.normalized ?? []), ...(query?.redirects ?? [])]) {
      if (step.from === current) current = step.to;
   }
   return current;
}

async function commonsPhotos(files: string[]): Promise<Map<string, PlacePhoto>> {
   const photos = new Map<string, PlacePhoto>();
   if (files.length === 0) return photos;
   const params = new URLSearchParams({
      action: "query",
      format: "json",
      formatversion: "2",
      prop: "imageinfo",
      iiprop: "url|extmetadata",
      iiurlwidth: String(PHOTO_WIDTH),
      iiextmetadatafilter: "Artist|LicenseShortName",
      titles: files.map((f) => `File:${f}`).join("|"),
   });
   type Page = {
      title: string;
      imageinfo?: {
         thumburl?: string;
         descriptionurl?: string;
         extmetadata?: Record<string, { value: string } | undefined>;
      }[];
   };
   const data = await getJson<QueryResponse<Page>>(
      `https://commons.wikimedia.org/w/api.php?${params}`
   );
   const byTitle = new Map(data.query?.pages?.map((p) => [p.title, p]));
   for (const file of files) {
      const page = byTitle.get(resolveTitle(`File:${file}`, data.query));
      const info = page?.imageinfo?.[0];
      if (!info?.thumburl || !info.descriptionurl) continue;
      const artist = info.extmetadata?.Artist?.value;
      photos.set(file, {
         src: info.thumburl,
         pageUrl: info.descriptionurl,
         artist: artist ? stripHtml(artist).slice(0, 80) : undefined,
         license: info.extmetadata?.LicenseShortName?.value,
      });
   }
   return photos;
}

// Las dos primeras frases de cada artículo de Wikipedia en español.
async function wikipediaSummaries(titles: string[]): Promise<Map<string, string>> {
   const summaries = new Map<string, string>();
   if (titles.length === 0) return summaries;
   const params = new URLSearchParams({
      action: "query",
      format: "json",
      formatversion: "2",
      prop: "extracts",
      exintro: "1",
      explaintext: "1",
      exsentences: "2",
      exlimit: "20",
      redirects: "1",
      titles: titles.join("|"),
   });
   type Page = { title: string; extract?: string };
   const data = await getJson<QueryResponse<Page>>(
      `https://es.wikipedia.org/w/api.php?${params}`
   );
   const byTitle = new Map(data.query?.pages?.map((p) => [p.title, p.extract]));
   for (const title of titles) {
      const raw = byTitle.get(resolveTitle(title, data.query));
      const extract = raw ? cleanSummary(raw) : undefined;
      if (extract) summaries.set(title, extract);
   }
   return summaries;
}

export const getCountryPlaces = cache(async (alpha3: string): Promise<CountryPlaces> => {
   if (!isAlpha3(alpha3)) return { places: [], unescoTotal: 0 };

   const unesco = toPlaces(await sortByPopularity(await sparql(unescoQuery(alpha3))), true);
   let raw = unesco;
   if (raw.length < MIN_PLACES) {
      const others = await sparql(otherPlacesQuery(alpha3))
         .then((rows) => toPlaces(rows, false))
         .catch(() => []);
      raw = [...raw, ...others.filter((p) => !raw.some((u) => u.id === p.id))];
   }
   // Primero los que tienen foto, sin perder el orden de popularidad.
   raw = [...raw.filter((p) => p.file), ...raw.filter((p) => !p.file)].slice(0, MAX_PLACES);

   const files = raw.flatMap((p) => (p.file ? [p.file] : []));
   const titles = raw.flatMap((p) => (p.article ? [articleTitle(p.article)] : []));
   const [photos, summaries] = await Promise.all([
      commonsPhotos(files).catch(() => new Map<string, PlacePhoto>()),
      wikipediaSummaries(titles).catch(() => new Map<string, string>()),
   ]);

   const places = raw.map((p): Place => {
      const summary = p.article ? summaries.get(articleTitle(p.article)) : undefined;
      const descriptionLang =
         p.descriptionLang && p.descriptionLang !== "es" ? p.descriptionLang : undefined;
      return {
         id: p.id,
         name: p.name,
         summary: summary ?? p.description,
         summaryLang: summary ? undefined : descriptionLang,
         articleUrl: p.article,
         photo: p.file ? photos.get(p.file) : undefined,
         unesco: p.unesco,
      };
   });
   return { places, unescoTotal: unesco.length };
});

export const getCountryIntro = cache(
   async (alpha3: string): Promise<CountryIntro | undefined> => {
      if (!isAlpha3(alpha3)) return undefined;
      const [row] = await sparql(countryArticleQuery(alpha3));
      const article = row?.article?.value;
      if (!article) return undefined;
      const slug = article.split("/wiki/")[1];
      const summary = await getJson<{
         extract?: string;
         content_urls?: { desktop?: { page?: string } };
      }>(`https://es.wikipedia.org/api/rest_v1/page/summary/${slug}`);
      if (!summary.extract) return undefined;
      return {
         text: summary.extract.replace(/[\u200B-\u200D\uFEFF]/g, ""),
         url: summary.content_urls?.desktop?.page ?? article,
      };
   }
);
