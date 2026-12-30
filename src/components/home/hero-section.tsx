import { buildAtmosphericLayers } from "@/components/home/atmospheric-layers";
import { LivingHero } from "@/components/home/living-hero";
import type { getProfile, getProjects } from "@/lib/reader";

type Profile = Awaited<ReturnType<typeof getProfile>>;
type Projects = Awaited<ReturnType<typeof getProjects>>;

export function HeroSection({
  profile,
  projects = [],
}: {
  profile: Profile;
  projects?: Projects;
}) {
  const projectSlugs = projects.map((project) => project.slug);
  const layers = buildAtmosphericLayers(projectSlugs);

  return (
    <LivingHero
      layers={layers}
      operatorName={profile?.name || "SURJYADIP SEN"}
      location={profile?.location || "Chennai, India"}
      pictureUrl={profile?.picture ?? null}
      resumeUrl={profile?.resume ?? null}
    />
  );
}
