"use client";

import Link from "next/link";

export default function Error({ reset }: { reset: () => void }) {
  return (
    <main className="bg-canvas grid grow place-items-center px-4 py-16">
      <section className="bg-surface-card border-primary w-full max-w-lg border-2 p-6 sm:p-8">
        <h1 className="font-headline-xl">Something went wrong</h1>
        <p className="text-secondary mt-3">We couldn’t load this page.</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => reset()}
            className="font-technical-sm border-primary bg-primary text-canvas hover:bg-canvas hover:text-primary focus-visible:outline-primary cursor-pointer border px-4 py-3 focus-visible:outline-2 focus-visible:outline-offset-2"
          >
            TRY AGAIN
          </button>
          <Link
            href="/"
            className="font-technical-sm border-primary hover:bg-primary hover:text-canvas focus-visible:outline-primary border px-4 py-3 uppercase focus-visible:outline-2 focus-visible:outline-offset-2"
          >
            Back to home
          </Link>
        </div>
      </section>
    </main>
  );
}
