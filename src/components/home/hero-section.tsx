import { buildAtmosphericLayers } from "@/components/home/atmospheric-layers";
import { LivingHero } from "@/components/home/living-hero";
import type { getPosts, getProfile, getProjects } from "@/lib/reader";

type Profile = Awaited<ReturnType<typeof getProfile>>;
type Posts = Awaited<ReturnType<typeof getPosts>>;
type Projects = Awaited<ReturnType<typeof getProjects>>;

export function HeroSection({
  profile,
  latestPosts,
  projects = [],
}: {
  profile: Profile;
  latestPosts: Posts;
  projects?: Projects;
}) {
  const postItems = latestPosts.slice(0, 3).map((post) => ({
    slug: post.slug,
    title: post.entry.title,
    publishedDate: post.entry.publishedDate ?? null,
  }));

  const projectSlugs = projects.map((project) => project.slug);
  const layers = buildAtmosphericLayers(postItems, projectSlugs);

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
