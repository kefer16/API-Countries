"use client";

import { useRef, useState } from "react";
import { Award, BookOpen, ChevronDown, ExternalLink as ExternalIcon, ImageOff } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import type { Place } from "@/lib/wikimedia";

const INITIAL_COUNT = 6;

// Cuadrícula de lugares: muestra 6 y el resto con "Mostrar más".
export function PlaceGrid({ places, countryName }: { places: Place[]; countryName: string }) {
   const [expanded, setExpanded] = useState(false);
   const listRef = useRef<HTMLUListElement>(null);
   const visible = expanded ? places : places.slice(0, INITIAL_COUNT);
   const hidden = places.length - INITIAL_COUNT;

   function showAll() {
      setExpanded(true);
      // Lleva el foco al primer lugar nuevo para seguir leyendo desde ahí.
      requestAnimationFrame(() => {
         listRef.current
            ?.querySelectorAll<HTMLElement>("[data-place-title]")
            [INITIAL_COUNT]?.focus();
      });
   }

   return (
      <div className="flex flex-col gap-5">
         <ul
            id="lugares-lista"
            ref={listRef}
            className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3"
         >
            {visible.map((place) => (
               <li key={place.id}>
                  <PlaceCard place={place} countryName={countryName} />
               </li>
            ))}
         </ul>
         {hidden > 0 && !expanded && (
            <div className="flex justify-center">
               <Button
                  variant="secondary"
                  onClick={showAll}
                  aria-expanded={expanded}
                  aria-controls="lugares-lista"
               >
                  <ChevronDown className="size-4" aria-hidden="true" />
                  Mostrar {hidden} {hidden === 1 ? "lugar más" : "lugares más"}
               </Button>
            </div>
         )}
      </div>
   );
}

function PlaceCard({ place, countryName }: { place: Place; countryName: string }) {
   return (
      <article className="flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-surface shadow-sm">
         <div className="relative aspect-4/3 bg-surface-muted">
            {place.photo ? (
               // eslint-disable-next-line @next/next/no-img-element
               <img
                  src={place.photo.src}
                  alt={`Foto de ${place.name}, ${countryName}`}
                  loading="lazy"
                  decoding="async"
                  className="size-full object-cover"
               />
            ) : (
               <div className="flex size-full flex-col items-center justify-center gap-2 text-sm text-muted">
                  <ImageOff className="size-6" aria-hidden="true" />
                  Sin foto disponible
               </div>
            )}
            {place.unesco && (
               <Badge tone="accent" className="absolute top-3 left-3 shadow-sm">
                  <Award className="size-3.5" aria-hidden="true" />
                  Patrimonio de la Humanidad
               </Badge>
            )}
         </div>

         <div className="flex flex-1 flex-col gap-3 p-4">
            <h3
               data-place-title
               tabIndex={-1}
               className="focus-ring rounded text-lg leading-snug font-bold"
            >
               {place.name}
            </h3>
            {place.summary && (
               <p className="line-clamp-4 text-sm leading-relaxed text-muted" lang={place.summaryLang}>
                  {place.summary}
               </p>
            )}
            <div className="mt-auto flex flex-col gap-2 pt-1">
               {place.articleUrl && (
                  <a
                     href={place.articleUrl}
                     target="_blank"
                     rel="noopener noreferrer"
                     className="focus-ring inline-flex w-fit items-center gap-1.5 rounded text-sm font-semibold text-accent hover:underline"
                  >
                     <BookOpen className="size-4" aria-hidden="true" />
                     Leer más<span className="sr-only"> sobre {place.name}</span> en Wikipedia
                     <ExternalIcon className="size-3.5 opacity-60" aria-hidden="true" />
                     <span className="sr-only">(se abre en una pestaña nueva)</span>
                  </a>
               )}
               {place.photo && <PhotoCredit photo={place.photo} />}
            </div>
         </div>
      </article>
   );
}

// Las fotos de Wikimedia Commons piden citar autor y licencia.
function PhotoCredit({ photo }: { photo: NonNullable<Place["photo"]> }) {
   const credit = [photo.artist, photo.license].filter(Boolean).join(" · ");
   return (
      <a
         href={photo.pageUrl}
         target="_blank"
         rel="noopener noreferrer"
         className="focus-ring w-fit rounded text-xs text-muted hover:text-fg hover:underline"
      >
         Foto: {credit || "Wikimedia Commons"}
         <span className="sr-only"> (ver la foto y su licencia en Wikimedia Commons, se abre en una pestaña nueva)</span>
      </a>
   );
}
