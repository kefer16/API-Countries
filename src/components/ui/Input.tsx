import type { InputHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/cn";

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
   // Texto para lectores de pantalla (el campo no muestra etiqueta visible).
   label: string;
   // Icono a la izquierda del texto.
   icon?: ReactNode;
   // Elemento a la derecha (por ejemplo, un indicador de carga).
   endAdornment?: ReactNode;
   containerClassName?: string;
}

export function Input({
   label,
   icon,
   endAdornment,
   containerClassName,
   className,
   type = "text",
   ...props
}: InputProps) {
   return (
      <label
         className={cn(
            "flex h-12 items-center gap-3 rounded-md bg-element px-4 text-foreground shadow-soft transition-colors",
            "focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-foreground",
            containerClassName
         )}
      >
         {icon && (
            <span className="shrink-0 opacity-70" aria-hidden="true">
               {icon}
            </span>
         )}
         <span className="sr-only">{label}</span>
         <input
            type={type}
            className={cn(
               "h-full w-full min-w-0 bg-transparent font-light outline-none placeholder:text-foreground/60",
               className
            )}
            {...props}
         />
         {endAdornment}
      </label>
   );
}
