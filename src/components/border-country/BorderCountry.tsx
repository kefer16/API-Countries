import { useEffect } from "react";
import { Link } from "react-router-dom";
import "./BorderCountry.scss";
import { useState } from "react";
import { CountryApi } from "../../apis/country/country.api";
import { CountryDto } from "../../apis/country/dto/Country.dto";
interface BorderCountryProps {
   alpha3: string;
   hasBorders: boolean;
}

export const BorderCountry = ({ alpha3, hasBorders }: BorderCountryProps) => {
   const [itemBoder, setItemBorder] = useState<CountryDto[]>([]);

   useEffect(() => {
      setItemBorder([]);
      // Sin fronteras no hace falta gastar una petición.
      if (!hasBorders) return;

      const apiCountry = new CountryApi();
      apiCountry
         .findBorders(alpha3)
         .then((resp) => setItemBorder(resp))
         .catch(() => setItemBorder([]));
   }, [alpha3, hasBorders]);

   return (
      <div className="container">
         <div className="bordercountry-container container-max">
            <p className="bordercountry-title">Border Countries:</p>
            <div className="bordercountry">
               {itemBoder.length > 0 ? (
                  itemBoder.map((country) => (
                     <Link
                        key={country.codes.alpha_3}
                        to={`/description/${encodeURIComponent(
                           country.codes.alpha_3
                        )}`}
                        className="bordercountry-item"
                     >
                        {country.names.common}
                     </Link>
                  ))
               ) : (
                  <p className="bordercountry-nofound">
                     No border country found
                  </p>
               )}
            </div>
         </div>
      </div>
   );
};
