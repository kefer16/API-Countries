import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/cn";

export type ButtonVariant = "primary" | "secondary" | "ghost" | "chip";
export type ButtonSize = "sm" | "md" | "lg" | "icon";

export interface ButtonStyleOptions {
   variant?: ButtonVariant;
   size?: ButtonSize;
   className?: string;
}

const base =
   "focus-ring inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 font-semibold whitespace-nowrap select-none " +
   "motion-safe:transition-colors disabled:pointer-events-none disabled:opacity-50 " +
   "aria-disabled:pointer-events-none aria-disabled:opacity-50";

const variants: Record<ButtonVariant, string> = {
   primary: "rounded-xl bg-accent text-accent-fg shadow-sm hover:bg-accent-hover",
   secondary:
      "rounded-xl border border-border bg-surface text-fg shadow-sm hover:bg-surface-muted",
   ghost: "rounded-xl text-fg hover:bg-surface-muted",
   // Botón de filtro: se marca con aria-pressed="true" (o aria-current).
   chip:
      "rounded-full border border-border bg-surface text-fg hover:bg-surface-muted " +
      "aria-pressed:border-accent aria-pressed:bg-accent aria-pressed:text-accent-fg aria-pressed:hover:bg-accent-hover " +
      "aria-[current=page]:border-accent aria-[current=page]:bg-accent aria-[current=page]:text-accent-fg",
};

// Alturas mínimas de 40-48 px para que sean fáciles de tocar.
const sizes: Record<ButtonSize, string> = {
   sm: "h-10 min-w-10 px-3 text-sm",
   md: "h-11 px-4 text-sm",
   lg: "h-12 px-5 text-base",
   icon: "size-11",
};

// Clases del botón, para reutilizarlas también en enlaces (<Link>, <a>).
export function buttonClasses({
   variant = "secondary",
   size = "md",
   className,
}: ButtonStyleOptions = {}): string {
   return cn(base, variants[variant], sizes[size], className);
}

export interface ButtonProps
   extends ButtonHTMLAttributes<HTMLButtonElement>,
      Omit<ButtonStyleOptions, "className"> {}

export function Button({
   variant,
   size,
   className,
   type = "button",
   ...props
}: ButtonProps) {
   return (
      <button
         type={type}
         className={buttonClasses({ variant, size, className })}
         {...props}
      />
   );
}
