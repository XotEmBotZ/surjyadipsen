import { getProfile } from "@/lib/reader";
import Link from "next/link";
import { MobileMenu } from "./mobile-menu";
import { ThemeToggle } from "./theme-toggle";

export default async function NavBar() {
  const profile = await getProfile();

  return (
    <header className="bg-canvas border-primary sticky top-0 z-50 mx-auto flex w-full items-center justify-between rounded-none border-b-2 px-6 py-3 transition-none duration-0 md:py-4">
      <div className="flex min-w-0 items-center gap-4 lg:gap-8">
        <Link
          href="/"
          className="text-primary truncate text-[13px] font-black tracking-tighter uppercase sm:text-base lg:text-2xl"
        >
          {profile?.siteName || "FIELD NOTES"}
        </Link>
        <nav className="hidden gap-2 md:flex">
          <Link
            href="/projects"
            className="font-inter text-primary hover:bg-primary hover:text-canvas border-none px-3 py-1 text-sm font-bold tracking-tighter uppercase transition-none"
          >
            PORTFOLIO
          </Link>
          <Link
            href="/posts"
            className="font-inter text-primary hover:bg-primary hover:text-canvas border-none px-3 py-1 text-sm font-bold tracking-tighter uppercase transition-none"
          >
            JOURNAL
          </Link>
          <Link
            href="/testimonials"
            className="font-inter text-primary hover:bg-primary hover:text-canvas border-none px-3 py-1 text-sm font-bold tracking-tighter uppercase transition-none"
          >
            ENDORSEMENTS
          </Link>
        </nav>
      </div>
      <div className="flex shrink-0 items-center gap-2 sm:gap-4">
        {profile?.email && (
          <a
            href={`mailto:${profile.email}`}
            className="border-primary bg-primary text-canvas font-inter hover:bg-canvas hover:text-primary hidden rounded-none border-2 px-4 py-2 text-sm font-bold tracking-tighter uppercase transition-none md:block"
          >
            CONTACT
          </a>
        )}
        <ThemeToggle />
        <MobileMenu details={profile} />
      </div>
    </header>
  );
}
