import type { InputHTMLAttributes, ReactNode } from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/cn";

export interface InputProps
   extends Omit<InputHTMLAttributes<HTMLInputElement>, "size"> {
   // Etiqueta visible encima del campo (o solo para lectores si labelHidden).
   label: string;
   labelHidden?: boolean;
   // Texto de ayuda debajo del campo, enlazado con aria-describedby.
   hint?: string;
   icon?: ReactNode;
   // Muestra un botón para borrar el texto cuando hay valor.
   onClear?: () => void;
   clearLabel?: string;
   endAdornment?: ReactNode;
   size?: "md" | "lg";
   containerClassName?: string;
}

export function Input({
   id,
   label,
   labelHidden = false,
   hint,
   icon,
   onClear,
   clearLabel = "Borrar texto",
   endAdornment,
   size = "md",
   containerClassName,
   className,
   value,
   type = "text",
   ...props
}: InputProps) {
   const inputId = id ?? `input-${label.replace(/\s+/g, "-").toLowerCase()}`;
   const hintId = hint ? `${inputId}-hint` : undefined;
   const hasValue = typeof value === "string" && value.length > 0;

   return (
      <div className={cn("flex flex-col gap-1.5", containerClassName)}>
         <label
            htmlFor={inputId}
            className={cn(
               "text-sm font-semibold text-fg",
               labelHidden && "sr-only"
            )}
         >
            {label}
         </label>
         <div
            className={cn(
               "flex items-center gap-3 rounded-2xl border border-border bg-surface px-4 text-fg shadow-sm",
               "focus-within:border-accent focus-within:ring-2 focus-within:ring-accent/30 motion-safe:transition",
               size === "lg" ? "h-14 text-lg" : "h-11 text-sm"
            )}
         >
            {icon && (
               <span className="shrink-0 text-muted" aria-hidden="true">
                  {icon}
               </span>
            )}
            <input
               id={inputId}
               type={type}
               value={value}
               aria-describedby={hintId}
               className={cn(
                  "h-full w-full min-w-0 bg-transparent outline-none placeholder:text-muted",
                  // Oculta la "x" nativa de type=search: usamos la nuestra.
                  "[&::-webkit-search-cancel-button]:appearance-none",
                  className
               )}
               {...props}
            />
            {endAdornment}
            {onClear && hasValue && (
               <button
                  type="button"
                  onClick={onClear}
                  aria-label={clearLabel}
                  className="focus-ring -mr-2 inline-flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-full text-muted hover:bg-surface-muted hover:text-fg"
               >
                  <X className="size-4" aria-hidden="true" />
               </button>
            )}
         </div>
         {hint && (
            <p id={hintId} className="text-sm text-muted">
               {hint}
            </p>
         )}
      </div>
   );
}
