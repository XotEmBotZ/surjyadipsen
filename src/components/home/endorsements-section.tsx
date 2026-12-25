import { formatDotDate } from "@/lib/date";
import { EndorsementsLink } from "@/components/posthog-trackers";
import type { getTestimonials } from "@/lib/reader";

type Testimonials = Awaited<ReturnType<typeof getTestimonials>>;

export function EndorsementsSection({
  testimonials,
}: {
  testimonials: Testimonials;
}) {
  return (
    <section className="bg-canvas border-primary flex flex-col gap-6 border-b-2 p-6 md:gap-8 md:border-b-0 md:p-0">
      <h2 className="font-headline-lg md:text-headline-lg border-primary text-2xl uppercase md:border-b-2 md:pb-2">
        FIELD ENDORSEMENTS
      </h2>
      <div className="grid grid-cols-1 gap-6 md:grid-cols-3 md:gap-8">
        {testimonials.length > 0 ? (
          testimonials.slice(0, 3).map((t) => (
            <div
              key={t.slug}
              className="border-primary bg-surface-card relative flex flex-col gap-4 border-2 p-6"
            >
              <div className="bg-primary text-canvas font-mono-data absolute -top-3 -right-2 px-2 py-1 text-[10px] uppercase">
                VERIFIED_LOG
              </div>
              <div className="font-mono-data text-mono-data border-primary/10 text-secondary flex justify-between border-b pb-2 text-[10px] uppercase">
                <span>
                  REF // {t.entry.authorRole} @ {t.entry.authorName}
                </span>
                <span>
                  {t.entry.publishedDate
                    ? formatDotDate(t.entry.publishedDate)
                    : ""}
                </span>
              </div>{" "}
              <p className="font-body-md md:text-body-md border-primary border-l-4 pl-4 text-sm uppercase italic">
                &quot;{t.entry.content}&quot;
              </p>
            </div>
          ))
        ) : (
          <div className="border-primary/20 font-mono-data col-span-full border-2 border-dashed p-12 text-center text-xs uppercase opacity-40">
            No endorsements logged. Waiting for transmission.
          </div>
        )}
      </div>
      <div className="mt-4 flex justify-center">
        <EndorsementsLink className="border-primary bg-primary text-canvas md:text-primary font-inter hover:bg-primary hover:text-canvas w-full border-2 px-8 py-4 text-center text-sm font-bold tracking-widest uppercase transition-none md:w-max md:bg-transparent md:py-3 md:tracking-tighter">
          VIEW ALL ENDORSEMENTS
        </EndorsementsLink>
      </div>
    </section>
  );
}
