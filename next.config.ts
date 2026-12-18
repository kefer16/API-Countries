import type { NextConfig } from "next";

const securityHeaders = [
   { key: "X-Content-Type-Options", value: "nosniff" },
   { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
   { key: "X-Frame-Options", value: "DENY" },
];

const nextConfig: NextConfig = {
   poweredByHeader: false,
   // Muestra en la consola del servidor cada petición a la API y si salió de caché.
   logging: { fetches: { fullUrl: true } },
   async redirects() {
      // Las fichas pasaron de /description/XXX a /pais/XXX.
      return [
         {
            source: "/description/:code",
            destination: "/pais/:code",
            permanent: true,
         },
      ];
   },
   async headers() {
      return [{ source: "/:path*", headers: securityHeaders }];
   },
};

export default nextConfig;
