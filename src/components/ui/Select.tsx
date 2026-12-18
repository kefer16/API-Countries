import type { SelectHTMLAttributes } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/cn";

export interface SelectOption {
   value: string;
   label: string;
}

export interface SelectProps
   extends Omit<SelectHTMLAttributes<HTMLSelectElement>, "size"> {
   label: string;
   labelHidden?: boolean;
   options: readonly SelectOption[];
   containerClassName?: string;
}

// Selector nativo (accesible por teclado y lectores de pantalla) con estilo propio.
export function Select({
   id,
   label,
   labelHidden = false,
   options,
   containerClassName,
   className,
   ...props
}: SelectProps) {
   const selectId = id ?? `select-${label.replace(/\s+/g, "-").toLowerCase()}`;

   return (
      <div className={cn("flex flex-col gap-1.5", containerClassName)}>
         <label
            htmlFor={selectId}
            className={cn(
               "text-sm font-semibold text-fg",
               labelHidden && "sr-only"
            )}
         >
            {label}
         </label>
         <div className="relative">
            <select
               id={selectId}
               className={cn(
                  "focus-ring h-11 w-full cursor-pointer appearance-none rounded-xl border border-border bg-surface pr-10 pl-4 text-sm font-semibold text-fg shadow-sm",
                  "hover:bg-surface-muted motion-safe:transition-colors",
                  "[&>option]:bg-surface [&>option]:text-fg",
                  className
               )}
               {...props}
            >
               {options.map((option) => (
                  <option key={option.value} value={option.value}>
                     {option.label}
                  </option>
               ))}
            </select>
            <ChevronDown
               className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted"
               aria-hidden="true"
            />
         </div>
      </div>
   );
}
