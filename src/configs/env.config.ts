export class EnvConfig {
   static url_api: string = process.env.REACT_APP_URL_API || "";
   // La key va en .env.local (ignorado por git), nunca en .env.
   static api_key: string = process.env.REACT_APP_RESTCOUNTRIES_API_KEY || "";
}
