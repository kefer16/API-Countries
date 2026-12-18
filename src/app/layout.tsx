import type { Metadata, Viewport } from "next";
import { Nunito_Sans } from "next/font/google";
import { Header } from "@/components/Header";
import "./globals.css";

const nunito = Nunito_Sans({
   subsets: ["latin"],
   weight: ["400", "600", "700", "800"],
   variable: "--font-nunito",
});

export const metadata: Metadata = {
   title: {
      default: "Países del mundo",
      template: "%s · Países del mundo",
   },
   description:
      "Busca cualquier país y descubre su capital, idiomas, moneda, vecinos y qué tener en cuenta para visitarlo.",
   icons: { icon: "/favicon.ico", apple: "/logo192.png" },
   manifest: "/manifest.json",
};

export const viewport: Viewport = {
   themeColor: [
      { media: "(prefers-color-scheme: light)", color: "#f8fafc" },
      { media: "(prefers-color-scheme: dark)", color: "#020617" },
   ],
};

// Aplica el tema guardado antes de pintar, para evitar un destello claro.
// Es un texto fijo: no incluye nada que venga del usuario.
const themeScript = `try{if(localStorage.getItem("countries-website-theme-is-dark")==="true")document.documentElement.classList.add("dark")}catch(e){}`;

export default function RootLayout({
   children,
}: Readonly<{ children: React.ReactNode }>) {
   return (
      <html lang="es" className={nunito.variable} suppressHydrationWarning>
         <head>
            <script dangerouslySetInnerHTML={{ __html: themeScript }} />
         </head>
         <body className="flex min-h-screen flex-col bg-bg font-sans text-fg antialiased">
            <a
               href="#contenido"
               className="focus-ring sr-only z-50 rounded-xl bg-accent px-4 py-2 font-semibold text-accent-fg focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
            >
               Saltar al contenido
            </a>
            <Header />
            <div className="flex-1">{children}</div>
            <footer className="border-t border-border">
               <div className="mx-auto flex max-w-6xl flex-col gap-1 px-4 py-6 text-sm text-muted sm:flex-row sm:justify-between sm:px-6">
                  <p>Países del mundo</p>
                  <p>
                     Datos de{" "}
                     <a
                        href="https://restcountries.com"
                        className="focus-ring rounded font-semibold text-fg underline underline-offset-4 hover:text-accent"
                     >
                        REST Countries
                     </a>
                  </p>
               </div>
            </footer>
         </body>
      </html>
   );
}
