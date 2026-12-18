<h1 align="center">Countries Web Site</h1>

<p align="center">
  <img src="public\logo192.png" alt="countires-logo" width="120px" height="120px"/>
  <br>
      <em>Web de paises
      <br>using TypeScript/JavaScript and other languages.</em>
  <br>
</p>


<p align="center">
   <a href="https://nodejs.org/en/blog/release/v18.0.0">
      <img alt="Static Badge" src="https://img.shields.io/badge/npm-v18.0.0-red?style=flat">
   </a>&nbsp;
   <a href="https://es.react.dev/">
      <img alt="Static Badge" src="https://img.shields.io/badge/react-v18.2.0-61DAFB?style=flat">
   </a>&nbsp;
   <a href="https://www.typescriptlang.org/">
      <img alt="Static Badge" src="https://img.shields.io/badge/type%20script-v4.8.3-3178C6?style=flat">
   </a>&nbsp;
</p>

## Configuración

Los datos vienen de la [API v5 de REST Countries](https://restcountries.com/docs/countries), que requiere una API key.

1. Crea una cuenta y una API key en [restcountries.com/api-keys](https://restcountries.com/api-keys).
2. En esa misma página, agrega a la key los dominios desde donde se usará la web (por ejemplo `localhost` y el dominio donde la publiques). Sin esto el navegador bloquea las peticiones (CORS).
3. Crea un archivo `.env.local` (está en `.gitignore`, no se sube a git) con:

   ```
   REACT_APP_RESTCOUNTRIES_API_KEY="tu_api_key"
   ```

4. `npm install` y `npm start`.

> La key termina dentro del JavaScript que se envía al navegador, así que cualquiera puede verla. Lo que la protege es la lista de dominios permitidos del paso 2.
