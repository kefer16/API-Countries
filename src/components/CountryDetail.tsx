import Link from "next/link";
import type { Country } from "@/lib/countries";
import { buttonClasses } from "@/components/ui/Button";

interface CountryDetailProps {
   country: Country;
   borders: Country[];
}

const join = (values: (string | undefined)[]) =>
   values.filter(Boolean).join(", ") || "—";

export function CountryDetail({ country, borders }: CountryDetailProps) {
   const nativeName =
      Object.values(country.names.native ?? {})[0]?.common ??
      country.names.common;
   const flag = country.flag?.url_svg;

   return (
      <article className="grid gap-10 md:grid-cols-2 md:items-start">
         {flag ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
               src={flag}
               alt={
                  country.flag?.description ||
                  `Bandera de ${country.names.common}`
               }
               className="w-full shadow-soft"
            />
         ) : (
            <div
               role="img"
               aria-label={`${country.names.common}: bandera no disponible`}
               className="aspect-3/2 w-full bg-foreground/10 shadow-soft"
            />
         )}

         <div>
            <h1 className="mb-6 text-3xl font-extrabold">
               {country.names.common}
            </h1>

            <dl className="grid gap-8 text-lg leading-loose font-light sm:grid-cols-2">
               <div>
                  <Row label="Native Name">{nativeName}</Row>
                  <Row label="Population">
                     {(country.population ?? 0).toLocaleString("en-US")}
                  </Row>
                  <Row label="Region">{country.region || "—"}</Row>
                  <Row label="Sub Region">{country.subregion || "—"}</Row>
                  <Row label="Capital">
                     {join((country.capitals ?? []).map((c) => c.name))}
                  </Row>
               </div>
               <div>
                  <Row label="Top Level Domain">{join(country.tlds ?? [])}</Row>
                  <Row label="Currencies">
                     {join((country.currencies ?? []).map((c) => c.name))}
                  </Row>
                  <Row label="Languages">
                     {join((country.languages ?? []).map((l) => l.name))}
                  </Row>
               </div>
            </dl>

            <section className="mt-10">
               <h2 className="mb-4 text-lg font-semibold">Border Countries:</h2>
               {borders.length > 0 ? (
                  <ul className="flex flex-wrap gap-3">
                     {borders
                        .filter((border) => border.codes?.alpha_3)
                        .map((border) => (
                        <li key={border.codes.alpha_3}>
                           <Link
                              href={`/description/${encodeURIComponent(
                                 border.codes.alpha_3
                              )}`}
                              className={buttonClasses({
                                 size: "sm",
                                 className: "px-6 font-light",
                              })}
                           >
                              {border.names.common}
                           </Link>
                        </li>
                     ))}
                  </ul>
               ) : (
                  <p className="font-light italic">No border country found</p>
               )}
            </section>
         </div>
      </article>
   );
}

function Row({
   label,
   children,
}: {
   label: string;
   children: React.ReactNode;
}) {
   return (
      <div className="flex flex-wrap gap-x-2">
         <dt className="font-semibold">{label}:</dt>
         <dd>{children}</dd>
      </div>
   );
}
