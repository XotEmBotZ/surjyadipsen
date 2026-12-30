export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"
).replace(/\/$/, "");

export function getSiteUrl() {
  return SITE_URL;
}

/**
 * Ensures a path is an absolute URL using the configured SITE_URL.
 */
export function getAbsoluteUrl(path?: string | null) {
  if (!path) return undefined;
  if (path.startsWith("http")) return path;
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  return `${SITE_URL}${normalizedPath}`;
}

/**
 * Generates the author array in compliance with Google Article guidelines.
 */
export function getAuthorSchema(name: string) {
  return [
    {
      "@type": "Person",
      name: name,
      url: SITE_URL,
    },
  ];
}

/**
 * Generates the image array in compliance with Google Article guidelines.
 */
export function getImageSchema(image?: string | null) {
  const url = getAbsoluteUrl(image);
  return url ? [url] : undefined;
}

/**
 * Generates the publisher object.
 */
export function getPublisherSchema(siteName: string) {
  return {
    "@type": "Organization",
    name: siteName,
    url: SITE_URL,
    logo: {
      "@type": "ImageObject",
      url: getAbsoluteUrl("/favicon.ico"),
    },
  };
}

/**
 * Generates a BreadcrumbList schema.
 */
export function getBreadcrumbSchema(items: { name: string; item: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: getAbsoluteUrl(item.item),
    })),
  };
}

/**
 * Generates an ItemList schema for summary pages.
 */
export function getItemListSchema(items: { url: string; position: number }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    itemListElement: items.map((item) => ({
      "@type": "ListItem",
      position: item.position,
      url: getAbsoluteUrl(item.url),
    })),
  };
}

/**
 * Generates a ProfilePage schema.
 */
export function getProfilePageSchema(
  profile: {
    name: string;
    alternateName: string;
    identifier: string;
    description: string;
    picture: string;
    socialLinks: readonly { readonly platform: string; readonly url: string }[];
    dateModified: string;
  },
  postsCount: number
) {
  return {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    dateCreated: "2026-04-30T20:54:29+05:30",
    dateModified: profile.dateModified
      ? new Date(profile.dateModified).toISOString()
      : undefined,
    mainEntity: {
      "@type": "Person",
      name: profile.name,
      alternateName: profile.alternateName,
      identifier: profile.identifier,
      agentInteractionStatistic: {
        "@type": "InteractionCounter",
        interactionType: "https://schema.org/WriteAction",
        userInteractionCount: postsCount,
      },
      description: profile.description,
      image: getAbsoluteUrl(profile.picture),
      sameAs:
        profile.socialLinks?.map((link) => link.url).filter(Boolean) || [],
    },
  };
}
