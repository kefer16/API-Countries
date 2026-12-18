"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Spinner } from "@/components/ui/Spinner";
import { REGIONS, RegionValue, homeHref } from "@/lib/search-params";

// Espera tras la última tecla antes de consultar, para ahorrar peticiones.
const SEARCH_DEBOUNCE_MS = 400;

interface FilterProps {
   region: RegionValue;
   search: string;
}

export function Filter({ region, search }: FilterProps) {
   const router = useRouter();
   const [isPending, startTransition] = useTransition();
   const [text, setText] = useState(search);
   const lastSentSearch = useRef(search);

   // Si la URL cambia desde fuera (atrás/adelante), se actualiza el campo,
   // sin pisar lo que se está escribiendo.
   useEffect(() => {
      if (search !== lastSentSearch.current) {
         lastSentSearch.current = search;
         setText(search);
      }
   }, [search]);

   function navigate(nextRegion: RegionValue, nextSearch: string) {
      lastSentSearch.current = nextSearch;
      startTransition(() => {
         router.replace(homeHref({ region: nextRegion, search: nextSearch }), {
            scroll: false,
         });
      });
   }

   useEffect(() => {
      const value = text.trim();
      if (value === lastSentSearch.current) return;
      const timer = setTimeout(
         () => navigate(region, value),
         SEARCH_DEBOUNCE_MS
      );
      return () => clearTimeout(timer);
      // eslint-disable-next-line react-hooks/exhaustive-deps
   }, [text, region]);

   return (
      <div className="sticky top-20 z-10 bg-background shadow-soft transition-colors">
         <form
            role="search"
            onSubmit={(event) => event.preventDefault()}
            className="mx-auto flex max-w-310 flex-col gap-4 px-5 py-5 sm:flex-row sm:justify-between sm:gap-8"
         >
            <Input
               label="Search for a country"
               placeholder="Search for a Country"
               value={text}
               onChange={(event) => setText(event.target.value)}
               icon={<Search className="size-5" />}
               endAdornment={isPending && <Spinner className="size-4" />}
               autoComplete="off"
               maxLength={60}
               containerClassName="w-full sm:max-w-md"
            />
            <Select
               label="Filter by region"
               options={REGIONS}
               value={region}
               onChange={(event) =>
                  navigate(event.target.value as RegionValue, text.trim())
               }
               containerClassName="w-full sm:w-56"
            />
         </form>
      </div>
   );
}
