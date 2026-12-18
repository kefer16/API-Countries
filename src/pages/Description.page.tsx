import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { Return } from "../components/return/Return";
import { BorderCountry } from "../components/border-country/BorderCountry";
import { Country } from "../components/country/Country";
import { Loader } from "../components/loader/Loader";
import { CountryApi, CountryApiError } from "../apis/country/country.api";
import { CountryDto } from "../apis/country/dto/Country.dto";
import { LineBreakDescripcion } from "../components/line-break/LineBreackDescription";

export const Description = () => {
   const { codeCountry } = useParams();
   const [country, setCountry] = useState<CountryDto>();
   const [error, setError] = useState("");

   useEffect(() => {
      window.scroll(0, 0);
      setCountry(undefined);
      setError("");

      const apiCountry = new CountryApi();
      apiCountry
         .findCountry(codeCountry ?? "")
         .then((resp) => {
            if (resp) {
               setCountry(resp);
            } else {
               setError("No se encontró el país.");
            }
         })
         .catch((err) => {
            setError(
               err instanceof CountryApiError
                  ? err.message
                  : "Ocurrió un error inesperado."
            );
         });
   }, [codeCountry]);

   if (error) {
      return (
         <div className="container-body">
            <LineBreakDescripcion />
            <Return />
            <div className="container">
               <p className="container-max">{error}</p>
            </div>
         </div>
      );
   }

   return (
      <div className="container-body">
         {country ? (
            <>
               <LineBreakDescripcion />
               <Return />
               <Country
                  key={country.codes.alpha_3}
                  svgImage={country.flag?.url_svg ?? ""}
                  imageDescription={country.flag?.description}
                  title={country.names.common}
                  nativeName={
                     Object.values(country.names.native ?? {})[0]?.common ??
                     country.names.common
                  }
                  population={country.population ?? 0}
                  region={country.region ?? ""}
                  subRegion={country.subregion ?? ""}
                  capital={(country.capitals ?? [])
                     .map((capital) => capital.name)
                     .join(", ")}
                  topLevelDomain={(country.tlds ?? []).join(", ")}
                  currencies={(country.currencies ?? [])
                     .map((currency) => currency.name)
                     .join(", ")}
                  languages={(country.languages ?? [])
                     .map((language) => language.name)
                     .join(", ")}
               />
               <BorderCountry
                  key={`cb${country.codes.alpha_3}`}
                  alpha3={country.codes.alpha_3}
                  hasBorders={(country.borders ?? []).length > 0}
               />
            </>
         ) : (
            <Loader oculte={false} />
         )}
      </div>
   );
};
