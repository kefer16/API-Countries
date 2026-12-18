import type { ReactNode } from "react";
import { ExternalLink as ExternalIcon } from "lucide-react";
import { buttonClasses, ButtonVariant } from "@/components/ui/Button";

// Enlace a otro sitio: se abre en pestaña nueva y lo avisa a lectores de pantalla.
export function ExternalLink({
   href,
   children,
   icon,
   variant = "secondary",
}: {
   href: string;
   children: ReactNode;
   icon?: ReactNode;
   variant?: ButtonVariant;
}) {
   return (
      <a
         href={href}
         target="_blank"
         rel="noopener noreferrer"
         className={buttonClasses({ variant, size: "md" })}
      >
         {icon}
         {children}
         <ExternalIcon className="size-3.5 opacity-60" aria-hidden="true" />
         <span className="sr-only">(se abre en una pestaña nueva)</span>
      </a>
   );
}
