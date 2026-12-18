import Link from "next/link";
import { ThemeToggle } from "@/components/ThemeToggle";

export function Header() {
   return (
      <header className="sticky top-0 z-20 bg-element shadow-soft transition-colors">
         <nav className="mx-auto flex h-20 max-w-310 items-center justify-between px-5 text-sm sm:text-lg">
            <Link href="/" className="font-extrabold">
               Where in the World?
            </Link>
            <ThemeToggle />
         </nav>
      </header>
   );
}
