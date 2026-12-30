export interface AtmosphericLayer {
  id: string;
  pill: string;
  hpa: string;
  kicker: string;
  titleLines: [string, string];
  desc: string;
  ctaLabel: string;
  ctaHref: string;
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
  };
}

export function buildAtmosphericLayers(
  projectSlugs: string[]
): AtmosphericLayer[] {
  const benchHref = projectSlugs.includes("edgeai-hand-gesture-classifier")
    ? "/projects/edgeai-hand-gesture-classifier"
    : "/projects";

  return [
    {
      id: "strato",
      pill: "30KM STRATO",
      hpa: "10 hPa",
      kicker: "LAYER 03 // STRATOSPHERE · 30 KM",
      titleLines: ["Field Notes.", "Logged."],
      desc: "Long-form debugging logs, architecture essays, and honest postmortems written above the weather.",
      ctaLabel: "READ JOURNAL →",
      ctaHref: "/posts",
    },
    {
      id: "jet",
      pill: "12KM JET",
      hpa: "200 hPa",
      kicker: "LAYER 02 // JET STREAM · 12 KM",
      titleLines: ["Weather ML.", "Downscaled."],
      desc: "Evaluating Pangu, GraphCast & GenCast at IMD—plus residual precipitation diffusion and fast GRIB visualizers.",
      ctaLabel: "OPEN MODELS →",
      ctaHref: "/projects",
    },
    {
      id: "cloud",
      pill: "05KM CLOUD",
      hpa: "500 hPa",
      kicker: "LAYER 01 // CLOUD DECK · 05 KM",
      titleLines: ["Simply", "Engineered."],
      desc: "Self-hosted homelab clusters, PostgreSQL audit engines, and real-time ingestion pipelines behind Traefik & Tailscale.",
      ctaLabel: "VIEW ARCHIVE →",
      ctaHref: "/projects",
    },
    {
      id: "ground",
      pill: "00KM GROUND",
      hpa: "1013 hPa",
      kicker: "LAYER 00 // SURFACE BENCH · 00 KM",
      titleLines: ["Bare Metal.", "Measured."],
      desc: "ESP32-S3 flight-controller firmware, SIMD k-NN gesture classification, and real microsecond timing captures.",
      ctaLabel: "OPEN BENCH →",
      ctaHref: benchHref,
    },
  ];
}
