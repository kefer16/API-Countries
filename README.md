<h1 align="center">Countries Web Site</h1>

<p align="center">
  <img src="public/logo192.png" alt="countires-logo" width="120px" height="120px"/>
  <br>
      <em>Web de paises
      <br>using TypeScript/JavaScript and other languages.</em>
  <br>
</p>


<p align="center">
   <a href="https://nodejs.org/">
      <img alt="Static Badge" src="https://img.shields.io/badge/node-%3E%3D20.9-red?style=flat">
   </a>&nbsp;
   <a href="https://es.react.dev/">
      <img alt="Static Badge" src="https://img.shields.io/badge/react-v19-61DAFB?style=flat"> </a>&nbsp;
   <a href="https://nextjs.org/">
      <img alt="Static Badge" src="https://img.shields.io/badge/next.js-v16-000000?style=flat"> </a>&nbsp;
   <a href="https://tailwindcss.com/">
      <img alt="Static Badge" src="https://img.shields.io/badge/tailwind%20css-v4-06B6D4?style=flat">
   </a>&nbsp;
   <a href="https://www.typescriptlang.org/">
      <img alt="Static Badge" src="https://img.shields.io/badge/type%20script-v5-3178C6?style=flat">
   </a>&nbsp;
</p>

## Configuración

Hecho con [Next.js](https://nextjs.org/) (App Router) y [Tailwind CSS](https://tailwindcss.com/). Los datos vienen de la [API v5 de REST Countries](https://restcountries.com/docs/countries), que requiere una API key.

1. Crea una cuenta y una API key en [restcountries.com/api-keys](https://restcountries.com/api-keys).
2. Crea un archivo `.env.local` (está en `.gitignore`, no se sube a git) con:

   ```
   RESTCOUNTRIES_API_KEY="tu_api_key"
   ```

3. Instala y arranca:

   ```bash
   npm install
   npm run dev
   ```

   Para producción: `npm run build` y luego `npm start`.

Las peticiones a la API se hacen en el servidor de Next.js, así que la key no llega al navegador y no hace falta permitir dominios en la configuración de la key.

## Cómo funciona

- **Búsqueda:** el servidor descarga el catálogo de países (3 peticiones de 100) y lo guarda en caché una hora, compartido entre todos los visitantes. La búsqueda, el filtro por región, el orden y la paginación se hacen sobre ese catálogo, sin gastar más cupo. Encuentra países por su nombre en español, en inglés o en su idioma (Alemania, Germany, Deutschland), con o sin tildes.
- **Ficha de cada país** (`/pais/ESP`): una petición por país, también en caché. Muestra datos clave, información para viajar (moneda, idiomas, conducción, prefijo, huso horario…), geografía, organizaciones y países vecinos.
- **Lugares que conocer:** en la ficha de cada país aparecen sus sitios Patrimonio de la Humanidad (o, si tiene pocos, otros lugares destacados), con foto, resumen en español y enlace a Wikipedia. También la introducción del país en español. Los datos vienen de Wikidata, Wikipedia y Wikimedia Commons (gratis y sin API key), se guardan en caché un día y cada foto muestra su autor y licencia. Ver `src/lib/wikimedia.ts`.
- **Sorpréndeme** (`/aleatorio`): abre la ficha de un país al azar.
- Las URLs antiguas `/description/XXX` redirigen a `/pais/XXX`.

## Estructura

- `src/app/`: rutas (`/`, `/pais/[code]`, `/aleatorio`), layout, pantallas de carga y estilos globales (colores en `globals.css`).
- `src/components/ui/`: controles reutilizables y accesibles (`Button`, `Input`, `Select`, `Badge`, `Skeleton`, `Spinner`).
- `src/components/`: componentes de la app (buscador, tarjetas, paginación, ficha del país).
- `src/lib/countries.ts`: acceso a la API, solo en el servidor.
- `src/lib/search.ts`: búsqueda y orden sobre el catálogo.
- `src/lib/wikimedia.ts`: lugares, fotos y textos en español desde Wikimedia, solo en el servidor.
- `src/lib/format.ts`: textos y formatos en español.
