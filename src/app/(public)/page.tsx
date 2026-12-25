import {
  getExperiences,
  getPosts,
  getProfile,
  getProjects,
  getTestimonials,
} from "@/lib/reader";
import { JSONLD } from "@/components/json-ld";
import { getProfilePageSchema } from "@/lib/seo";
import { HeroSection } from "@/components/home/hero-section";
import { LedgerSection } from "@/components/home/ledger-section";
import { EndorsementsSection } from "@/components/home/endorsements-section";
import { ProjectsSection } from "@/components/home/projects-section";
import { ContactSection } from "@/components/home/contact-section";

export default async function HomePage() {
  const [profile, posts, projects, experiences, testimonials] =
    await Promise.all([
      getProfile(),
      getPosts(),
      getProjects(),
      getExperiences(),
      getTestimonials(),
    ]);

  const profileSchema = profile
    ? getProfilePageSchema(
        {
          name: profile.name,
          alternateName: profile.alternateName,
          identifier: profile.identifier,
          description: profile.description,
          picture: profile.picture,
          socialLinks: profile.socialLinks || [],
          dateModified: profile.dateModified,
        },
        posts.length
      )
    : null;

  return (
    <main className="bg-canvas text-primary selection:bg-primary selection:text-canvas relative flex flex-col antialiased">
      {profileSchema && (
        <JSONLD data={profileSchema as Record<string, unknown>} />
      )}
      <HeroSection
        profile={profile}
        latestPosts={posts.slice(0, 5)}
        projects={projects}
      />
      <div className="mx-auto flex w-full flex-col gap-0 md:max-w-7xl md:gap-24 md:px-6 md:py-24">
        <LedgerSection profile={profile} experiences={experiences} />
        <EndorsementsSection testimonials={testimonials} />
        <ProjectsSection projects={projects} />
        <ContactSection profile={profile} />
      </div>
    </main>
  );
}
