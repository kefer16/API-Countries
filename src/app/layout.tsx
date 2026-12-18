import type { Metadata, Viewport } from "next";
import { Nunito_Sans } from "next/font/google";
import { Header } from "@/components/Header";
import "./globals.css";

const nunito = Nunito_Sans({
   subsets: ["latin"],
   weight: ["300", "600", "800"],
   variable: "--font-nunito",
});

export const metadata: Metadata = {
   title: {
      default: "Countries Web Site",
      template: "%s | Countries Web Site",
   },
   description: "Busca países y consulta su información.",
   icons: { icon: "/favicon.ico", apple: "/logo192.png" },
   manifest: "/manifest.json",
};

export const viewport: Viewport = {
   themeColor: "#000000",
};

// Aplica el tema guardado antes de pintar, para evitar un destello claro.
// Es un texto fijo: no incluye nada que venga del usuario.
const themeScript = `try{if(localStorage.getItem("countries-website-theme-is-dark")==="true")document.documentElement.classList.add("dark")}catch(e){}`;

export default function RootLayout({
   children,
}: Readonly<{ children: React.ReactNode }>) {
   return (
      <html lang="en" className={nunito.variable} suppressHydrationWarning>
         <head>
            <script dangerouslySetInnerHTML={{ __html: themeScript }} />
         </head>
         <body className="min-h-screen bg-background font-sans text-foreground antialiased transition-colors">
            <Header />
            {children}
         </body>
      </html>
   );
}
