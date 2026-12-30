import Markdoc from "@markdoc/markdoc";
import { MarkdocRenderer } from "@/components/markdoc-renderer";
import { formatMonthYear, formatYear } from "@/lib/date";
import type { getExperiences, getProfile } from "@/lib/reader";

type Profile = Awaited<ReturnType<typeof getProfile>>;
type Experiences = Awaited<ReturnType<typeof getExperiences>>;

export function LedgerSection({
  profile,
  experiences,
}: {
  profile: Profile;
  experiences: Experiences;
}) {
  return (
    <section
      id="ledger"
      className="border-primary flex scroll-mt-20 flex-col border-t-2 md:border-t-0"
    >
      <div className="bg-primary text-canvas flex items-center justify-between p-6 md:hidden">
        <h2 className="font-headline-lg text-lg font-black tracking-tighter uppercase">
          PROFESSIONAL LEDGER
        </h2>
        <span className="font-mono-data text-xs uppercase">[TAB: 001]</span>
      </div>
      <h2 className="font-headline-lg text-headline-lg border-primary hidden border-b-2 pb-2 uppercase md:block">
        PROFESSIONAL LEDGER
      </h2>

      <div className="flex gap-2 pt-3 md:gap-8">
        <div className="divide-primary border-primary flex flex-col divide-y-2 border-b-2 md:gap-4 md:divide-y-0 md:border-b-0">
          <div className="bg-surface-muted border-primary font-technical-sm text-technical-sm border-b-2 p-2 text-center uppercase md:border-2 md:border-b-2">
            <span className="md:hidden">01 / </span>EXPERIENCE
          </div>
          {experiences.length > 0 ? (
            experiences.slice(0, 2).map((exp) => (
              <div
                key={exp.slug}
                className="border-primary bg-surface-card flex flex-col gap-2 p-6 md:border-2 md:p-4"
              >
                <div className="border-primary flex items-start justify-between border-b-2 pb-2">
                  <span className="font-bold uppercase">{exp.entry.role}</span>
                  <span className="font-mono-data text-mono-data text-xs md:text-sm">
                    {exp.entry.dateRange.start
                      ? formatMonthYear(exp.entry.dateRange.start)
                      : ""}
                    -
                    {exp.entry.dateRange.end
                      ? formatMonthYear(exp.entry.dateRange.end)
                      : "PRESENT"}
                  </span>
                </div>
                <span className="font-technical-sm text-technical-sm uppercase opacity-60">
                  {exp.entry.company}
                </span>
                <div className="flex flex-wrap gap-0.5">
                  {exp.entry.techStack.slice(0, 15).map((tag) => (
                    <span
                      key={tag}
                      className="border-primary font-mono-data bg-canvas text-primary border-1 px-2 py-1 text-xs font-bold uppercase"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
                <div className="font-body-md mt-2 text-sm leading-relaxed uppercase opacity-80">
                  {exp.entry.description}
                </div>
                <div className="mt-2 text-right text-xs">
                  {exp.entry.location?.toUpperCase() || "REMOTE"}
                </div>
              </div>
            ))
          ) : (
            <div className="font-mono-data p-12 text-center text-xs uppercase opacity-40">
              No experience logged.
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 md:gap-8 md:pt-3">
        <div className="border-primary flex flex-col border-b-2 md:gap-4 md:border-b-0">
          <div className="bg-surface-muted border-primary font-technical-sm text-technical-sm border-b-2 p-2 text-center uppercase md:border-2 md:border-b-2">
            <span className="md:hidden">02 / </span>KNOWLEDGE BASE
          </div>
          <div className="border-primary bg-surface-card w-full overflow-hidden p-0 md:border-2">
            <table className="font-mono-data text-mono-data w-full text-left *:text-sm">
              <thead>
                <tr className="bg-surface-muted border-primary border-b-2">
                  <th className="font-technical-sm text-technical-sm border-primary border-r-2 p-2 uppercase">
                    DOMAIN
                  </th>
                  <th className="font-technical-sm text-technical-sm p-2 uppercase">
                    SKILLS
                  </th>
                </tr>
              </thead>
              <tbody>
                {profile?.skills?.map((skill) => (
                  <tr
                    key={skill.category}
                    className="border-primary border-b-2 last:border-b-0"
                  >
                    <td className="border-primary border-r-2 p-2 text-[10px] font-bold uppercase">
                      {skill.category}
                    </td>
                    <td className="p-2 text-[10px] uppercase">
                      {skill.items.join(", ")}
                    </td>
                  </tr>
                )) || (
                  <tr>
                    <td
                      colSpan={2}
                      className="p-4 text-center uppercase opacity-40"
                    >
                      Waiting for data...
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="border-primary flex flex-col border-b-2 md:gap-4 md:border-b-0">
          <div className="bg-surface-muted border-primary font-technical-sm text-technical-sm border-b-2 p-2 text-center uppercase md:border-2 md:border-b-2">
            <span className="md:hidden">03 / </span>CORE COMPETENCIES
          </div>
          <div className="border-primary bg-surface-card flex flex-wrap gap-2 p-6 md:border-2 md:p-4">
            {profile?.skills
              ?.flatMap((s) => s.items)
              .slice(0, 15)
              .map((skill) => (
                <span
                  key={skill}
                  className="border-primary font-mono-data bg-canvas text-primary border-2 px-2 py-1 text-[10px] font-bold uppercase"
                >
                  {skill}
                </span>
              )) || (
              <span className="uppercase opacity-40">No skills found.</span>
            )}
          </div>
        </div>
      </div>

      <div className="border-primary mt-0 grid grid-cols-1 border-t-2 md:mt-8 md:grid-cols-3 md:gap-8 md:border-t-0">
        <div className="border-primary flex flex-col border-b-2 md:col-span-2 md:gap-4 md:border-b-0">
          <div className="bg-surface-muted border-primary font-technical-sm text-technical-sm border-b-2 p-2 text-center uppercase md:border-2 md:border-b-2">
            BIOGRAPHY // MISSION STATEMENT
          </div>
          <div className="border-primary bg-surface-card font-body-md text-md p-6 leading-relaxed uppercase italic opacity-90 md:border-2 md:border-l-8 md:p-8 md:text-lg">
            {profile?.bio ? (
              <MarkdocRenderer
                content={Markdoc.transform(Markdoc.parse(profile.bio))}
              />
            ) : (
              "Awaiting transmission of operative background..."
            )}
          </div>
        </div>

        <div className="border-primary flex flex-col border-b-2 md:gap-4 md:border-b-0">
          <div className="bg-surface-muted border-primary font-technical-sm text-technical-sm border-b-2 p-2 text-center uppercase md:border-2 md:border-b-2">
            EDUCATION // CREDENTIALS
          </div>
          <div className="divide-primary flex h-full flex-col divide-y-2 md:gap-4 md:divide-y-0">
            {profile?.education?.map((edu) => (
              <div
                key={`${edu.institution}-${edu.degree}`}
                className="border-primary bg-surface-card flex flex-col gap-1 p-6 md:border-2 md:p-4"
              >
                <div className="border-primary/20 flex items-start justify-between border-b pb-1">
                  <span className="text-xs font-bold uppercase">
                    {edu.degree}
                  </span>
                  <span className="font-mono-data text-[10px]">
                    {edu.dateRange.end
                      ? formatYear(edu.dateRange.end)
                      : "PRESENT"}
                  </span>
                </div>
                <span className="font-technical-sm text-[10px] uppercase opacity-60">
                  {edu.institution}
                </span>
                {edu.grade && (
                  <span className="font-mono-data bg-primary text-canvas mt-1 w-max px-2 text-[10px]">
                    GRADE: {edu.grade}
                  </span>
                )}
              </div>
            )) || (
              <div className="p-8 text-center uppercase opacity-40">
                No credentials logged.
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
