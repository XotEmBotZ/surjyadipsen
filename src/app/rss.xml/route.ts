import { getReader } from "@/lib/reader";
import { getSiteUrl } from "@/lib/seo";

export const dynamic = "force-static";

function escapeXml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

export async function GET() {
  const reader = await getReader();
  const [profile, posts] = await Promise.all([
    reader.singletons.profile.read().catch(() => null),
    reader.collections.posts.all().catch(() => []),
  ]);

  const siteUrl = getSiteUrl();
  const siteTitle = profile?.siteName || "Field Notes";
  const siteDescription =
    profile?.description || "Technical ledger and field notes.";

  const sortedPosts = [...posts].sort((a, b) => {
    const dateA = a.entry.publishedDate
      ? new Date(a.entry.publishedDate).getTime()
      : 0;
    const dateB = b.entry.publishedDate
      ? new Date(b.entry.publishedDate).getTime()
      : 0;
    return dateB - dateA;
  });

  const items = sortedPosts
    .map((post) => {
      const link = `${siteUrl}/posts/${post.slug}`;
      const pubDate = post.entry.publishedDate
        ? new Date(post.entry.publishedDate).toUTCString()
        : null;
      const description = post.entry.summary || "";
      const category = post.entry.category
        ? `<category>${escapeXml(post.entry.category)}</category>`
        : "";

      return [
        "    <item>",
        `      <title>${escapeXml(post.entry.title)}</title>`,
        `      <link>${escapeXml(link)}</link>`,
        `      <guid isPermaLink="true">${escapeXml(link)}</guid>`,
        `      <description>${escapeXml(description)}</description>`,
        pubDate ? `      <pubDate>${pubDate}</pubDate>` : "",
        category ? `      ${category}` : "",
        "    </item>",
      ]
        .filter(Boolean)
        .join("\n");
    })
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(siteTitle)}</title>
    <link>${escapeXml(siteUrl)}</link>
    <description>${escapeXml(siteDescription)}</description>
    <language>en-us</language>
    <atom:link href="${escapeXml(`${siteUrl}/rss.xml`)}" rel="self" type="application/rss+xml" />
${items}
  </channel>
</rss>
`;

  return new Response(xml, {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=3600",
    },
  });
}
