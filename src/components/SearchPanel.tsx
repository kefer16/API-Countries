"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Search, Shuffle } from "lucide-react";
import { Button, buttonClasses } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Spinner } from "@/components/ui/Spinner";
import {
   HomeQuery,
   MAX_SEARCH_LENGTH,
   REGIONS,
   RegionValue,
   SORTS,
   SortValue,
   homeHref,
} from "@/lib/search-params";

// Espera tras la última tecla antes de buscar.
const SEARCH_DEBOUNCE_MS = 300;

export function SearchPanel({ query }: { query: HomeQuery }) {
   const router = useRouter();
   const [isPending, startTransition] = useTransition();
   const [text, setText] = useState(query.search);
   const lastSentSearch = useRef(query.search);

   // Si la URL cambia desde fuera (atrás/adelante), se actualiza el campo
   // sin pisar lo que se está escribiendo.
   useEffect(() => {
      if (query.search !== lastSentSearch.current) {
         lastSentSearch.current = query.search;
         setText(query.search);
      }
   }, [query.search]);

   // Cambiar búsqueda, región u orden vuelve siempre a la página 1.
   function update(changes: Partial<HomeQuery>) {
      const next = { ...query, search: text.trim(), ...changes, page: 1 };
      lastSentSearch.current = next.search;
      startTransition(() => {
         router.replace(homeHref(next), { scroll: false });
      });
   }

   useEffect(() => {
      const value = text.trim();
      if (value === lastSentSearch.current) return;
      const timer = setTimeout(
         () => update({ search: value }),
         SEARCH_DEBOUNCE_MS
      );
      return () => clearTimeout(timer);
      // eslint-disable-next-line react-hooks/exhaustive-deps
   }, [text]);

   return (
      <section aria-labelledby="buscar-titulo" className="flex flex-col gap-5">
         <form
            role="search"
            aria-label="Buscar países"
            onSubmit={(event) => {
               event.preventDefault();
               update({ search: text.trim() });
            }}
            className="flex flex-col gap-3 sm:flex-row sm:items-end"
         >
            <Input
               id="busqueda"
               type="search"
               size="lg"
               label="Nombre del país"
               labelHidden
               placeholder="Busca un país: Perú, Japan, Deutschland…"
               value={text}
               onChange={(event) => setText(event.target.value)}
               onClear={() => {
                  setText("");
                  update({ search: "" });
               }}
               clearLabel="Borrar búsqueda"
               icon={<Search className="size-5" />}
               endAdornment={
                  isPending ? <Spinner className="size-5 text-muted" /> : null
               }
               autoComplete="off"
               spellCheck={false}
               enterKeyHint="search"
               maxLength={MAX_SEARCH_LENGTH}
               containerClassName="flex-1"
            />
            {/* Enlace normal (no <Link>) para no precargar un país al azar. */}
            <a
               href="/aleatorio"
               className={buttonClasses({
                  variant: "primary",
                  size: "lg",
                  className: "h-14 rounded-2xl",
               })}
            >
               <Shuffle className="size-5" aria-hidden="true" />
               Sorpréndeme
            </a>
         </form>

         <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div
               role="group"
               aria-labelledby="regiones-titulo"
               className="flex flex-col gap-1.5"
            >
               <span id="regiones-titulo" className="text-sm font-semibold">
                  Región
               </span>
               <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
                  {REGIONS.map((region) => (
                     <Button
                        key={region.value}
                        variant="chip"
                        size="sm"
                        aria-pressed={query.region === region.value}
                        onClick={() =>
                           update({ region: region.value as RegionValue })
                        }
                     >
                        {region.label}
                     </Button>
                  ))}
               </div>
            </div>

            <Select
               id="orden"
               label="Ordenar por"
               options={SORTS}
               value={query.sort}
               onChange={(event) =>
                  update({ sort: event.target.value as SortValue })
               }
               containerClassName="w-full sm:w-56"
            />
         </div>
      </section>
   );
}
