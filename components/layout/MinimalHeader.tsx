import Link from "next/link";
import { Wordmark } from "@/components/ui/Wordmark";
import { gym } from "@/lib/gym";

/** Header for the 404 and error pages: the wordmark back to the one-page site and the trial link. */
export function MinimalHeader() {
  return (
    <header className="absolute inset-x-0 top-0 z-50">
      <div className="container-site flex h-(--nav-h) items-center justify-between gap-4">
        <Link href="/" className="-mx-1 inline-flex min-h-11 items-center px-1 text-[1.6rem] lg:text-[1.85rem]" aria-label={`${gym.name}, home`}>
          <Wordmark />
        </Link>
        <Link href="/#trial" className="inline-flex min-h-11 items-center font-semibold tracking-wide uppercase underline underline-offset-4">
          Book a free trial
        </Link>
      </div>
    </header>
  );
}
