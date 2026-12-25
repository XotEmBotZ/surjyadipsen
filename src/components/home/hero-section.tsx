import Image from "next/image";
import Link from "next/link";
import bg from "@/app/(public)/BG.png";
import { formatShortDate } from "@/lib/date";
import { ScrollIndicator } from "@/components/scroll-indicator";
import { ResumeDownloadButton } from "@/components/posthog-trackers";
import type { getPosts, getProfile } from "@/lib/reader";

type Profile = Awaited<ReturnType<typeof getProfile>>;
type Posts = Awaited<ReturnType<typeof getPosts>>;

export function HeroSection({
  profile,
  latestPosts,
}: {
  profile: Profile;
  latestPosts: Posts;
}) {
  return (
    <section
      id="landing"
      className="relative flex min-h-screen flex-col overflow-hidden"
    >
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-0 flex flex-col justify-end overflow-hidden">
        <Image src={bg} alt="" className="w-full object-bottom" priority />
      </div>

      <div className="relative z-10 grid flex-1 grid-cols-1 gap-12 p-6 md:grid-cols-[3fr_2fr] md:p-12">
        <div className="flex flex-col overflow-hidden">
          <h1 className="font-sans text-5xl leading-[0.85] font-black tracking-tighter uppercase lg:text-7xl xl:text-8xl">
            Simply
            <br />
            Engineered.
          </h1>

          <div className="mt-16 flex flex-col items-center gap-0 md:flex-row md:items-start md:gap-10">
            <div className="relative aspect-square max-h-90 w-1/2 shrink-0 p-1">
              {profile?.picture ? (
                <Image
                  src={profile.picture}
                  alt={profile.name || "Profile"}
                  fill
                  className="object-contain"
                />
              ) : (
                <div className="bg-secondary flex h-full w-full items-center justify-center">
                  <span className="text-5xl font-black">
                    {profile?.name?.[0] || "S"}
                  </span>
                </div>
              )}
            </div>

            <div className="max-w-md space-y-8">
              <div className="space-y-2">
                <h2 className="text-secondary font-mono text-sm font-bold tracking-[0.2em] uppercase">
                  OPERATOR // {profile?.name || "IDENTITY_PENDING"}
                </h2>
                <p className="font-mono text-xs uppercase opacity-60">
                  ROLE: {profile?.role || "SYSTEM ARCHITECT"}
                </p>
              </div>
              <p className="text-xl leading-tight font-bold md:text-3xl">
                {profile?.description || "Technical Ledger and Documentation"}
              </p>
            </div>
          </div>
        </div>

        <div className="mb-25 flex flex-col">
          <div className="border-primary bg-card border-2">
            <div className="border-primary bg-secondary/10 flex items-center justify-between border-b-2 px-5 py-4">
              <h2 className="font-mono text-sm font-bold tracking-widest uppercase">
                Field Journal{" "}
                <span className="text-secondary mx-2 font-normal">|</span>{" "}
                LATEST ENTRIES
              </h2>
              <Link
                href="/posts"
                className="flex items-center gap-1.5 font-mono text-xs font-bold uppercase hover:underline"
              >
                <span>posts</span>
              </Link>
            </div>

            <table className="w-full text-left font-mono text-xs md:text-sm">
              <thead className="border-primary bg-secondary/30 border-b">
                <tr className="text-secondary tracking-widest uppercase">
                  <th className="px-1 py-3 font-normal md:px-5">No.</th>
                  <th className="px-5 py-3 font-normal">Topic</th>
                  <th className="px-5 py-3 text-right font-normal">Date</th>
                </tr>
              </thead>
              <tbody className="divide-primary divide-y">
                {latestPosts.map((post, i) => (
                  <tr
                    key={post.slug}
                    className="group hover:bg-secondary/20 cursor-pointer transition-colors"
                  >
                    <td className="text-secondary text-center md:p-5">
                      {i + 1}
                    </td>
                    <td className="px-5 py-5 font-bold decoration-2 group-hover:underline">
                      <Link
                        href={`/posts/${post.slug}`}
                        className="block w-full"
                      >
                        {post.entry.title}
                      </Link>
                    </td>
                    <td className="text-secondary px-5 py-5 text-right font-medium whitespace-nowrap">
                      {post.entry.publishedDate
                        ? formatShortDate(post.entry.publishedDate)
                        : "N/A"}
                    </td>
                  </tr>
                ))}
                {latestPosts.length === 0 && (
                  <tr>
                    <td
                      colSpan={3}
                      className="text-secondary px-5 py-12 text-center font-bold tracking-widest uppercase"
                    >
                      No entries found in log.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
            {profile?.resume && (
              <div className="border-primary border-t-2 p-4">
                <ResumeDownloadButton
                  href={profile.resume}
                  className="bg-primary text-canvas hover:bg-canvas hover:text-primary border-primary flex items-center justify-center gap-2 border-2 px-6 py-3 font-mono text-xs font-bold tracking-widest uppercase transition-none"
                >
                  <span>Download Technical Resume [PDF]</span>
                </ResumeDownloadButton>
              </div>
            )}
          </div>
        </div>
      </div>

      <ScrollIndicator />
    </section>
  );
}
