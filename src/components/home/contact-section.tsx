import { ContactForm } from "@/components/contact-form";
import type { getProfile } from "@/lib/reader";

type Profile = Awaited<ReturnType<typeof getProfile>>;

export function ContactSection({ profile }: { profile: Profile }) {
  return (
    <section className="bg-surface-card border-primary flex flex-col gap-12 p-6 md:flex-row md:border-2 md:p-8">
      <div className="flex flex-1 flex-col gap-4">
        <h2 className="font-headline-lg md:text-headline-lg text-2xl tracking-tighter uppercase">
          INITIATE CONTACT
        </h2>
        <p className="font-mono-data text-secondary text-xs md:hidden">
          SECURE CHANNEL V.04
        </p>
        <p className="font-body-md md:text-body-md text-sm leading-relaxed uppercase opacity-80">
          For project inquiries or system consultations, please submit the
          standard request form. Responses are typically dispatched within 48
          hours.
        </p>
        <div className="font-mono-data text-mono-data mt-auto flex flex-col gap-2 text-xs md:text-sm">
          <span className="flex items-center gap-2">
            <span>[M]</span> {profile?.email || "pending@contact.net"}
          </span>
          <span className="flex items-center gap-2">
            <span>[L]</span> {profile?.location || "SECTOR 4, NY"}
          </span>
        </div>
      </div>
      <div className="flex-1">
        <div className="border-primary border-2 bg-transparent p-6">
          <ContactForm />
        </div>
      </div>
    </section>
  );
}
