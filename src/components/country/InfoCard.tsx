import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

// Sección de la ficha con título, icono y una lista de datos.
export function InfoCard({
   id,
   title,
   icon,
   children,
   className,
}: {
   id: string;
   title: string;
   icon: ReactNode;
   children: ReactNode;
   className?: string;
}) {
   return (
      <section
         aria-labelledby={id}
         className={cn(
            "flex flex-col gap-4 rounded-2xl border border-border bg-surface p-5 shadow-sm sm:p-6",
            className
         )}
      >
         <h2 id={id} className="flex items-center gap-2.5 text-lg font-bold">
            <span
               className="inline-flex size-9 items-center justify-center rounded-xl bg-accent-soft text-accent-soft-fg"
               aria-hidden="true"
            >
               {icon}
            </span>
            {title}
         </h2>
         {children}
      </section>
   );
}

export interface InfoItem {
   label: string;
   value: ReactNode;
   // Idioma del valor si no es español (por ejemplo "en").
   lang?: string;
}

// Lista de pares etiqueta/valor; omite los que no tienen dato.
export function InfoList({ items }: { items: InfoItem[] }) {
   const visible = items.filter(
      (item) => item.value !== undefined && item.value !== "" && item.value !== null
   );
   return (
      <dl className="grid gap-x-6 gap-y-4 sm:grid-cols-2">
         {visible.map((item) => (
            <div key={item.label} className="flex flex-col gap-0.5">
               <dt className="text-sm text-muted">{item.label}</dt>
               <dd className="font-semibold" lang={item.lang}>
                  {item.value}
               </dd>
            </div>
         ))}
      </dl>
   );
}
