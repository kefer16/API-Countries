"use client";

import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/Button";

export const THEME_STORAGE_KEY = "countries-website-theme-is-dark";

export function ThemeToggle() {
   const [isDark, setIsDark] = useState(false);

   // El script del layout ya aplicó la clase "dark" antes de pintar;
   // aquí solo se sincroniza el estado del botón.
   useEffect(() => {
      setIsDark(document.documentElement.classList.contains("dark"));
   }, []);

   function toggleTheme() {
      const next = !isDark;
      document.documentElement.classList.toggle("dark", next);
      try {
         localStorage.setItem(THEME_STORAGE_KEY, String(next));
      } catch {
         // Sin localStorage (modo privado estricto) el tema no se recuerda.
      }
      setIsDark(next);
   }

   return (
      <Button
         shape="pill"
         onClick={toggleTheme}
         aria-pressed={isDark}
         className="font-semibold"
      >
         {isDark ? (
            <>
               <Moon className="size-5 text-[#FFF2C1]" aria-hidden="true" />
               Dark Mode
            </>
         ) : (
            <>
               <Sun className="size-5 text-[#FFE02F]" aria-hidden="true" />
               Light Mode
            </>
         )}
      </Button>
   );
}
