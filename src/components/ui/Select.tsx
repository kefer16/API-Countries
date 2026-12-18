import type { SelectHTMLAttributes } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/cn";

export interface SelectOption {
   value: string;
   label: string;
}

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
   // Texto para lectores de pantalla (el selector no muestra etiqueta visible).
   label: string;
   options: readonly SelectOption[];
   containerClassName?: string;
}

export function Select({
   label,
   options,
   containerClassName,
   className,
   ...props
}: SelectProps) {
   return (
      <label className={cn("relative inline-flex", containerClassName)}>
         <span className="sr-only">{label}</span>
         <select
            className={cn(
               "h-12 w-full cursor-pointer appearance-none rounded-md bg-element pr-11 pl-5 font-light text-foreground shadow-soft transition-colors",
               "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground",
               "[&>option]:bg-element [&>option]:text-foreground",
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
            className="pointer-events-none absolute top-1/2 right-4 size-4 -translate-y-1/2 text-foreground"
            aria-hidden="true"
         />
      </label>
   );
}
