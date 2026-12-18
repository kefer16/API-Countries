import {
   ChangeEvent,
   FormEvent,
   useCallback,
   useEffect,
   useState,
} from "react";
import "./Filter.scss";
import { Grid } from "../grid/Grid";
import { Search as SearchIcon } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { LineBreackHeader } from "../line-break/LineBreackHeader";
import Pagination from "../pagination/Pagination";
import { CountryDto } from "../../apis/country/dto/Country.dto";
import {
   CountryApi,
   CountryApiError,
} from "../../apis/country/country.api";
const filterOptions: FilterProps[] = [
   {
      code: "all",
      name: "Filter to by Region",
   },
   {
      code: "africa",
      name: "Africa",
   },
   {
      code: "americas",
      name: "America",
   },
   {
      code: "asia",
      name: "Asia",
   },

   {
      code: "europe",
      name: "Europe",
   },
   {
      code: "oceania",
      name: "Oceania",
   },
];

interface FilterProps {
   code: string;
   name: string;
}

// Nombre de la región tal como lo espera la API v5.
const apiRegions: Record<string, string> = {
   africa: "Africa",
   americas: "Americas",
   asia: "Asia",
   europe: "Europe",
   oceania: "Oceania",
};

// Espera antes de consultar mientras se escribe, para ahorrar peticiones.
const SEARCH_DEBOUNCE_MS = 400;
export const Filter = () => {
   const navigate = useNavigate();

   const [countriesFiltered, setCountriesFiltered] = useState<CountryDto[]>([]);
   const [numbersPages, setNumbersPages] = useState<number[]>([]);
   const [numbersResults] = useState<number>(8);
   const [currentPage, setCurrentPage] = useState<number>(1);
   const [region, setRegion] = useState("");
   const [search, setSearch] = useState("");
   const [error, setError] = useState("");

   function buildUrl(regionId: string, searchText: string, page: number) {
      const params = new URLSearchParams({
         regionid: regionId,
         search: searchText,
         page: String(page),
      });
      return `/?${params.toString()}`;
   }

   function filterSubmit(e: FormEvent<HTMLFormElement>) {
      e.preventDefault();
   }

   function regionSelected(e: ChangeEvent<HTMLSelectElement>) {
      const regionId = e.target.value;
      const pageInitial = 1;
      setRegion(regionId);
      setCurrentPage(pageInitial);
      navigate(buildUrl(regionId, search, pageInitial));
   }

   function searchChange(e: ChangeEvent<HTMLInputElement>) {
      e.preventDefault();
      const searchContent = e.target.value;
      const pageInitial = 1;
      setSearch(searchContent);
      setCurrentPage(pageInitial);
      navigate(buildUrl(region, searchContent, pageInitial));
   }
   const changePage = (page: number) => {
      setRegion(region);
      setSearch(search);
      setCurrentPage(page);
      navigate(buildUrl(region, search, page));
   };
   function generationArrayNumbers(quantityElements: number): number[] {
      return Array.from({ length: quantityElements }, (_, index) => index + 1);
   }
   const getCountries = useCallback(
      async (
         searchValue: string,
         regionCode: string,
         numbersResults: number,
         currentPage: number
      ) => {
         const apiCountry = new CountryApi();
         try {
            const { countries, total } = await apiCountry.listCountries(
               apiRegions[regionCode] ?? "",
               searchValue,
               numbersResults,
               currentPage
            );
            setError("");
            setNumbersPages(
               generationArrayNumbers(Math.ceil(total / numbersResults))
            );
            setCountriesFiltered(countries);
         } catch (err) {
            setError(
               err instanceof CountryApiError
                  ? err.message
                  : "Ocurrió un error inesperado."
            );
            setNumbersPages([]);
            setCountriesFiltered([]);
         }
      },
      []
   );

   useEffect(() => {
      const queryString = window.location.search;
      const urlParams = new URLSearchParams(queryString);

      const regionid = urlParams.get("regionid");
      const searchcontent = urlParams.get("search");
      const page = urlParams.get("page");
      const regionvalidada = regionid === null ? "all" : regionid;
      const searchValida = searchcontent === null ? "" : searchcontent;
      let pageValida = page === null ? 1 : Number(page);
      pageValida =
         Number.isInteger(pageValida) && pageValida > 0 ? pageValida : 1;

      setRegion(regionvalidada);
      setSearch(searchValida);
      setCurrentPage(pageValida);

      const timer = setTimeout(() => {
         getCountries(searchValida, regionvalidada, numbersResults, pageValida);
      }, SEARCH_DEBOUNCE_MS);
      return () => clearTimeout(timer);
   }, [region, search, numbersResults, currentPage, getCountries]);

   return (
      <>
         <div className="filter-body container">
            <div className="filter-container container-max">
               <form onSubmit={filterSubmit} className="form-container">
                  <div className="form-container-search">
                     <SearchIcon className="form-container-search-icon" />
                     <input
                        id="input-search"
                        value={search}
                        onChange={searchChange}
                        type="text"
                        placeholder="Search for a Country"
                        className="form-container-search-input"
                        autoComplete="off"
                     />
                  </div>

                  <select
                     value={region}
                     onChange={regionSelected}
                     className="form-container-filter"
                  >
                     {filterOptions.map((option) => (
                        <option
                           key={option.code}
                           className="form-container-filter-option"
                           value={option.code}
                        >
                           {option.name}
                        </option>
                     ))}
                  </select>
               </form>
            </div>
         </div>
         <LineBreackHeader />
         {error ? (
            <div className="container">
               <p className="container-max filter-error">{error}</p>
            </div>
         ) : (
            <Grid countries={countriesFiltered} />
         )}
         <Pagination
            numbersPage={numbersPages}
            currentPage={currentPage}
            funCurrentPage={changePage}
         />
      </>
   );
};
