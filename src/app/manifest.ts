import type { MetadataRoute } from "next";
import { getReader } from "@/lib/reader";

export default async function manifest(): Promise<MetadataRoute.Manifest> {
  const reader = await getReader();
  const profile = await reader.singletons.profile.read().catch(() => null);
  const name = profile?.siteName || "Field Notes";

  return {
    name,
    short_name: name,
    description: profile?.description || "Technical ledger and field notes.",
    start_url: "/",
    display: "standalone",
    background_color: "#fff7db",
    theme_color: "#000000",
    icons: [
      {
        src: "/android-chrome-192x192.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        src: "/android-chrome-512x512.png",
        sizes: "512x512",
        type: "image/png",
      },
    ],
  };
}
