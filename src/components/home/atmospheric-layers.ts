import { formatShortDate } from "@/lib/date";

export interface LayerRow {
  label: string;
  meta: string;
  href?: string;
}

export interface AtmosphericLayer {
  id: string;
  pill: string;
  hpa: string;
  kicker: string;
  titleLines: [string, string];
  desc: string;
  cardTitle: string;
  ctaLabel: string;
  ctaHref: string;
  modelIndex: 0 | 1 | 2 | 3;
  rows: LayerRow[];
}

export interface SkyStop {
  h: number;
  t: [number, number, number];
  b: [number, number, number];
}

export const SKY_STOPS: SkyStop[] = [
  { h: 0, t: [15, 22, 38], b: [28, 36, 54] },
  { h: 5.8, t: [58, 78, 114], b: [238, 182, 148] },
  { h: 9.0, t: [223, 235, 244], b: [255, 247, 219] },
  { h: 13.0, t: [219, 234, 246], b: [255, 247, 219] },
  { h: 17.5, t: [226, 206, 198], b: [247, 226, 200] },
  { h: 19.6, t: [32, 38, 62], b: [112, 72, 82] },
  { h: 22.0, t: [15, 22, 38], b: [28, 36, 54] },
  { h: 24.0, t: [15, 22, 38], b: [28, 36, 54] },
];

export interface SkyPalette {
  topRgb: string;
  bottomRgb: string;
  dark: boolean;
  fg: string;
  inv: string;
  cardBg: string;
}

const lerp = (a: number, b: number, u: number) => a + (b - a) * u;

export function interpolateSky(hr: number): SkyPalette {
  const normalized = ((hr % 24) + 24) % 24;
  let a = SKY_STOPS[0];
  let b = SKY_STOPS[1];
  for (let i = 0; i < SKY_STOPS.length - 1; i++) {
    if (normalized >= SKY_STOPS[i].h && normalized <= SKY_STOPS[i + 1].h) {
      a = SKY_STOPS[i];
      b = SKY_STOPS[i + 1];
      break;
    }
  }
  const u = (normalized - a.h) / Math.max(0.001, b.h - a.h);
  const tc = a.t.map((v, i) => Math.round(lerp(v, b.t[i], u)));
  const bc = a.b.map((v, i) => Math.round(lerp(v, b.b[i], u)));
  const dark = normalized < 6.4 || normalized > 18.8;
  return {
    topRgb: `rgb(${tc[0]}, ${tc[1]}, ${tc[2]})`,
    bottomRgb: `rgb(${bc[0]}, ${bc[1]}, ${bc[2]})`,
    dark,
    fg: dark ? "#f3f4f2" : "#111c26",
    inv: dark ? "#0e1524" : "#f2f3f0",
    cardBg: dark ? "rgba(12, 18, 32, 0.52)" : "rgba(255, 255, 255, 0.48)",
  };
}

export interface HeroPostItem {
  slug: string;
  title: string;
  publishedDate: string | null;
}

export function buildAtmosphericLayers(
  latestPosts: HeroPostItem[],
  projectSlugs: string[]
): AtmosphericLayer[] {
  const slugSet = new Set(projectSlugs);
  const projectHref = (slug: string) =>
    slugSet.has(slug) ? `/projects/${slug}` : "/projects";

  const journalRows: LayerRow[] =
    latestPosts.length > 0
      ? latestPosts.slice(0, 3).map((post) => ({
          label: post.title,
          meta: post.publishedDate
            ? formatShortDate(post.publishedDate)
            : "N/A",
          href: `/posts/${post.slug}`,
        }))
      : [
          {
            label: "Debugging Pi Wi-Fi RTL8822BU",
            meta: "LOG",
            href: "/posts",
          },
          {
            label: "Traefik + ACME-DNS HSTS Fix",
            meta: "LOG",
            href: "/posts",
          },
          {
            label: "Tailscale Homelab Topology",
            meta: "LOG",
            href: "/posts",
          },
        ];

  return [
    {
      id: "strato",
      pill: "30KM STRATO",
      hpa: "10 hPa",
      kicker: "LAYER 03 // STRATOSPHERE · 30 KM",
      titleLines: ["Field Notes.", "Logged."],
      desc: "Long-form debugging logs, architecture essays, and honest postmortems written above the weather.",
      cardTitle: "FIELD JOURNAL // ATTENTION MESH",
      ctaLabel: "READ JOURNAL →",
      ctaHref: "/posts",
      modelIndex: 0,
      rows: journalRows,
    },
    {
      id: "jet",
      pill: "12KM JET",
      hpa: "200 hPa",
      kicker: "LAYER 02 // JET STREAM · 12 KM",
      titleLines: ["Weather ML.", "Downscaled."],
      desc: "Evaluating Pangu, GraphCast & GenCast at IMD—plus residual precipitation diffusion and fast GRIB visualizers.",
      cardTitle: "CORRDIFF // 18-STEP RESIDUAL",
      ctaLabel: "OPEN MODELS →",
      ctaHref: "/projects",
      modelIndex: 1,
      rows: [
        { label: "CorrDiff Stage-2 U-Net", meta: "JAX", href: "/projects" },
        { label: "MetSel GRIB2 Inspector", meta: "Python", href: "/projects" },
        { label: "xotplot Fast Scrubbing", meta: "NetCDF", href: "/projects" },
      ],
    },
    {
      id: "cloud",
      pill: "05KM CLOUD",
      hpa: "500 hPa",
      kicker: "LAYER 01 // CLOUD DECK · 05 KM",
      titleLines: ["Simply", "Engineered."],
      desc: "Self-hosted homelab clusters, PostgreSQL audit engines, and real-time ingestion pipelines behind Traefik & Tailscale.",
      cardTitle: "TAILSCALE // PACKET ROUTE",
      ctaLabel: "VIEW ARCHIVE →",
      ctaHref: "/projects",
      modelIndex: 2,
      rows: [
        {
          label: "CryptoDataAggregator",
          meta: "TimescaleDB",
          href: projectHref("crypto-data-aggregator"),
        },
        {
          label: "Pg-Tol Faculty Console",
          meta: "pgaudit",
          href: "/projects",
        },
        {
          label: "Pi-Lab Cluster",
          meta: "CH 157",
          href: projectHref("home-lab"),
        },
      ],
    },
    {
      id: "ground",
      pill: "00KM GROUND",
      hpa: "1013 hPa",
      kicker: "LAYER 00 // SURFACE BENCH · 00 KM",
      titleLines: ["Bare Metal.", "Measured."],
      desc: "ESP32-S3 flight-controller firmware, SIMD k-NN gesture classification, and real microsecond timing captures.",
      cardTitle: "NEW-DRONE // IMU JITTER BENCH",
      ctaLabel: "OPEN BENCH →",
      ctaHref: projectHref("edgeai-hand-gesture-classifier"),
      modelIndex: 3,
      rows: [
        { label: "Median Read Bracket", meta: "663 µs" },
        { label: "p99 / Max Spike", meta: "1,096 / 2,679 µs" },
        {
          label: "gestureRecog k-NN",
          meta: "ESP32-S3",
          href: projectHref("edgeai-hand-gesture-classifier"),
        },
      ],
    },
  ];
}
