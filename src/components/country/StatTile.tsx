import type { ReactNode } from "react";

// Dato destacado (capital, población…) en la cabecera de la ficha.
export function StatTile({
   icon,
   label,
   value,
   detail,
}: {
   icon: ReactNode;
   label: string;
   value: ReactNode;
   detail?: ReactNode;
}) {
   return (
      <div className="flex flex-col gap-2 rounded-2xl border border-border bg-surface p-4 shadow-sm">
         <dt className="flex items-center gap-2 text-sm text-muted">
            <span aria-hidden="true" className="text-accent">
               {icon}
            </span>
            {label}
         </dt>
         <dd className="flex flex-col">
            <span className="text-xl leading-tight font-bold text-balance">
               {value}
            </span>
            {detail && <span className="text-sm text-muted">{detail}</span>}
         </dd>
      </div>
   );
}
