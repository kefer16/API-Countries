import Link from "next/link";
import { Globe2 } from "lucide-react";
import { ThemeToggle } from "@/components/ThemeToggle";

export function Header() {
   return (
      <header className="sticky top-0 z-30 border-b border-border bg-surface/85 backdrop-blur supports-[backdrop-filter]:bg-surface/70">
         <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
            <Link
               href="/"
               className="focus-ring -ml-2 flex items-center gap-2 rounded-xl px-2 py-1 text-lg font-extrabold"
            >
               <span className="inline-flex size-9 items-center justify-center rounded-xl bg-accent text-accent-fg">
                  <Globe2 className="size-5" aria-hidden="true" />
               </span>
               Países del mundo
            </Link>
            <ThemeToggle />
         </div>
      </header>
   );
}
