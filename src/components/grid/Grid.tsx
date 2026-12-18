import { Card } from "../card/Card";
import "./Grid.scss";
import { Loader } from "../loader/Loader";
import { CountryDto } from "../../apis/country/dto/Country.dto";
interface GridProps {
   countries: CountryDto[];
}

export const Grid = ({ countries }: GridProps) => {
   return (
      <div className="container">
         {countries ? (
            <div className="gridcountries container-max ">
               {countries.length === 0 && (
                  <p className="gridcountries-vacio">
                     No country found, change filters
                  </p>
               )}
               {countries.map((country) => {
                  return (
                     <Card
                        key={country.codes.alpha_3}
                        code={country.codes.alpha_3}
                        image={country.flag?.url_png ?? ""}
                        name={country.names.common}
                        population={(country.population ?? 0).toLocaleString()}
                        region={country.region ?? ""}
                        capital={(country.capitals ?? [])
                           .map((capital) => capital.name)
                           .join(", ")}
                     />
                  );
               })}
            </div>
         ) : (
            <Loader />
         )}
      </div>
   );
};
