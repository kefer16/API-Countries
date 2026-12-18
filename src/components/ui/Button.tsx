import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/cn";

type ButtonSize = "sm" | "md" | "icon";
type ButtonShape = "rounded" | "pill";

export interface ButtonStyleOptions {
   size?: ButtonSize;
   shape?: ButtonShape;
   active?: boolean;
   className?: string;
}

const base =
   "inline-flex cursor-pointer items-center justify-center gap-2 text-foreground shadow-soft transition-colors select-none " +
   "hover:bg-black/30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground " +
   "disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-element";

const sizes: Record<ButtonSize, string> = {
   sm: "h-8 min-w-8 px-2.5 text-sm",
   md: "h-10 px-5 text-base",
   icon: "size-8",
};

const shapes: Record<ButtonShape, string> = {
   rounded: "rounded-md",
   pill: "rounded-full",
};

// Clases del botón, para reutilizarlas también en enlaces (<Link>).
export function buttonClasses({
   size = "md",
   shape = "rounded",
   active = false,
   className,
}: ButtonStyleOptions = {}): string {
   return cn(
      base,
      sizes[size],
      shapes[shape],
      // Un solo color de fondo, para que no compitan dos clases bg-*.
      active ? "bg-black/30" : "bg-element",
      className
   );
}

export interface ButtonProps
   extends ButtonHTMLAttributes<HTMLButtonElement>,
      Omit<ButtonStyleOptions, "className"> {}

export function Button({
   size,
   shape,
   active,
   className,
   type = "button",
   ...props
}: ButtonProps) {
   return (
      <button
         type={type}
         className={buttonClasses({ size, shape, active, className })}
         {...props}
      />
   );
}
