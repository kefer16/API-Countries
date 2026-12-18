import Link from "next/link";
import { buttonClasses } from "@/components/ui/Button";

export default function NotFound() {
   return (
      <main className="mx-auto flex max-w-310 flex-col items-center gap-6 px-5 py-24 text-center">
         <h1 className="text-3xl font-extrabold">Country not found</h1>
         <p className="font-light">
            No encontramos ese país. Revisa el código o vuelve al inicio.
         </p>
         <Link href="/" className={buttonClasses({ className: "font-light" })}>
            Back to home
         </Link>
      </main>
   );
}
