import Link from "next/link";

export default function NotFound() {
  return (
    <main className="bg-canvas grid grow place-items-center px-4 py-16">
      <section className="bg-surface-card border-primary w-full max-w-lg border-2 p-6 sm:p-8">
        <p className="font-mono-data mb-3">404</p>
        <h1 className="font-headline-xl">Page not found</h1>
        <p className="text-secondary mt-3">
          This page may have moved or been removed.
        </p>
        <Link
          href="/"
          className="font-technical-sm border-primary hover:bg-primary hover:text-canvas focus-visible:outline-primary mt-6 inline-block border px-4 py-3 uppercase focus-visible:outline-2 focus-visible:outline-offset-2"
        >
          Back to home
        </Link>
      </section>
    </main>
  );
}
