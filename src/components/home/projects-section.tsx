import Image from "next/image";
import Link from "next/link";
import { formatYear } from "@/lib/date";
import type { getProjects } from "@/lib/reader";

type Projects = Awaited<ReturnType<typeof getProjects>>;

export function ProjectsSection({ projects }: { projects: Projects }) {
  return (
    <section className="bg-surface-card border-primary flex flex-col border-b-2 md:gap-8 md:border-b-0 md:bg-transparent">
      <div className="border-primary flex items-center gap-4 border-b-2 p-6 md:border-b-0 md:p-0 md:pb-2">
        <span className="text-xl font-black md:hidden">#</span>
        <h2 className="font-headline-lg md:text-headline-lg text-2xl uppercase">
          PROJECT ARCHIVE
        </h2>
      </div>
      <div className="grid grid-cols-1 gap-4 p-4 md:grid-cols-2 md:gap-8 md:p-0 lg:grid-cols-3">
        {projects.length > 0 ? (
          projects.slice(0, 3).map((project, i) => (
            <div
              key={project.slug}
              className="border-primary bg-canvas flex flex-col border-2"
            >
              <div className="border-primary bg-surface-muted group relative h-48 overflow-hidden border-b-2 md:aspect-video md:h-auto">
                {project.entry.images?.[0] ? (
                  <Image
                    src={project.entry.images[0] as string}
                    alt={project.entry.name}
                    fill
                    className="object-cover transition-none group-hover:scale-105"
                  />
                ) : (
                  <div className="bg-surface-dim flex h-full w-full items-center justify-center text-4xl font-black opacity-10">
                    PROJECT_{i}
                  </div>
                )}
              </div>
              <div className="flex flex-col gap-2 p-4">
                <div className="flex items-start justify-between">
                  <span className="text-lg font-bold uppercase md:text-base">
                    Project: {project.entry.name}
                  </span>
                  <span className="font-mono-data border-primary bg-primary text-canvas border-2 px-2 text-xs md:hidden">
                    {project.entry.dateRange?.start
                      ? formatYear(project.entry.dateRange.start)
                      : "N/A"}
                  </span>
                </div>
                <span className="font-technical-sm line-clamp-2 text-xs uppercase opacity-80 md:text-sm">
                  {project.entry.summary ||
                    "Systematic approach to digital architecture and frontend ecosystems."}
                </span>
                <Link
                  href={`/projects/${project.slug}`}
                  className="border-primary font-mono-data hover:bg-primary hover:text-canvas w-full border-2 px-4 py-2 text-center text-xs uppercase transition-none md:mt-2 md:w-max md:border-0 md:p-0 md:text-sm md:normal-case md:underline"
                >
                  VIEW LOG
                </Link>
              </div>
            </div>
          ))
        ) : (
          <div className="border-primary/20 font-mono-data col-span-full border-2 border-dashed p-24 text-center text-xs uppercase opacity-40">
            Empty Archive. Waiting for content input.
          </div>
        )}
      </div>
    </section>
  );
}
