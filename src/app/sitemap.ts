import type { MetadataRoute } from "next";
import { getReader } from "@/lib/reader";
import { getSiteUrl } from "@/lib/seo";

function parseContentDate(value?: string | null) {
  if (!value) return undefined;
  const timestamp = Date.parse(value);
  return Number.isFinite(timestamp) ? new Date(timestamp) : undefined;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const reader = await getReader();
  const baseUrl = getSiteUrl();

  const [posts, projects, profile] = await Promise.all([
    reader.collections.posts.all().catch(() => []),
    reader.collections.projects.all().catch(() => []),
    reader.singletons.profile.read().catch(() => null),
  ]);

  const postUrls = posts.map((post) => ({
    url: `${baseUrl}/posts/${post.slug}`,
    lastModified:
      parseContentDate(post.entry.lastUpdatedDate) ??
      parseContentDate(post.entry.publishedDate),
    changeFrequency: "weekly" as const,
    priority: 0.8,
  }));

  const projectUrls = projects.map((project) => ({
    url: `${baseUrl}/projects/${project.slug}`,
    lastModified:
      parseContentDate(project.entry.lastUpdatedDate) ??
      parseContentDate(project.entry.dateRange.end) ??
      parseContentDate(project.entry.dateRange.start),
    changeFrequency: "monthly" as const,
    priority: 0.8,
  }));

  const contentUrls = [...postUrls, ...projectUrls];
  let latestContentDate = parseContentDate(profile?.dateModified);
  for (const { lastModified } of contentUrls) {
    if (
      lastModified &&
      (!latestContentDate || lastModified > latestContentDate)
    ) {
      latestContentDate = lastModified;
    }
  }

  const staticUrls: MetadataRoute.Sitemap = [
    {
      url: baseUrl,
      lastModified: latestContentDate,
      changeFrequency: "yearly",
      priority: 1,
    },
    {
      url: `${baseUrl}/posts`,
      lastModified: latestContentDate,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/projects`,
      lastModified: latestContentDate,
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/testimonials`,
      lastModified: latestContentDate,
      changeFrequency: "monthly",
      priority: 0.7,
    },
  ];

  return [
    ...staticUrls,
    ...contentUrls.map((entry) => ({
      ...entry,
      lastModified: entry.lastModified ?? new Date(),
    })),
  ];
}
