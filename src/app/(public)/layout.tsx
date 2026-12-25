import type { Metadata } from "next";
import { getReader } from "@/lib/reader";
import { getSiteUrl } from "@/lib/seo";
import NavBar from "@/components/Navbar";
import Footer from "@/components/Footer";

export async function generateMetadata(): Promise<Metadata> {
  const reader = await getReader();
  const profile = await reader.singletons.profile.read().catch(() => null);
  const siteUrl = getSiteUrl();

  const title = profile?.siteName || "Portfolio";
  const description = profile?.description || "My professional portfolio";
  const ogImage = profile?.ogImage ? { url: profile.ogImage } : undefined;

  return {
    metadataBase: new URL(siteUrl),
    title: {
      default: title,
      template: `%s | ${title}`,
    },
    description,
    alternates: {
      types: {
        "application/rss+xml": "/rss.xml",
      },
    },
    openGraph: {
      title: {
        default: title,
        template: `%s | ${title}`,
      },
      description,
      url: "/",
      siteName: title,
      locale: "en_US",
      type: "website",
      images: ogImage ? [ogImage] : [],
    },
    twitter: {
      card: "summary_large_image",
      title: {
        default: title,
        template: `%s | ${title}`,
      },
      description,
      images: ogImage ? [ogImage] : [],
    },
  };
}

export default async function PublicLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <>
      <NavBar />
      <div className="grow">{children}</div>
      <Footer />
    </>
  );
}
