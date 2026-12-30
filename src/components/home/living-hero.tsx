"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  interpolateSky,
  type AtmosphericLayer,
} from "@/components/home/atmospheric-layers";
import { ResumeDownloadButton } from "@/components/posthog-trackers";
import { ScrollIndicator } from "@/components/scroll-indicator";
import { useSiteTheme, type SiteTheme } from "@/lib/site-theme";

function syncCanvasSize(
  canvas: HTMLCanvasElement,
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number
) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const targetW = Math.max(1, Math.round(w * dpr));
  const targetH = Math.max(1, Math.round(h * dpr));
  if (canvas.width !== targetW || canvas.height !== targetH) {
    canvas.width = targetW;
    canvas.height = targetH;
  }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

const DEFAULT_LAYER_INDEX = 2; // 05KM CLOUD (500 hPa)
const LEE_WAVE_ROWS = 22;
const START_HOUR = { light: 9.4, dark: 22.5 };

export function LivingHero({
  layers,
  operatorName,
  location,
  pictureUrl,
  resumeUrl,
}: {
  layers: AtmosphericLayer[];
  operatorName: string;
  location?: string | null;
  pictureUrl?: string | null;
  resumeUrl?: string | null;
}) {
  const [activeIdx, setActiveIdx] = useState(DEFAULT_LAYER_INDEX);
  const theme = useSiteTheme();
  const [playbackOverrides, setPlaybackOverrides] = useState<
    Partial<Record<SiteTheme, boolean>>
  >({});
  const autoPlay = playbackOverrides[theme] ?? theme === "light";
  const [reducedMotion, setReducedMotion] = useState(false);

  const sectionRef = useRef<HTMLElement>(null);
  const bgCanvasRef = useRef<HTMLCanvasElement>(null);
  const altPointerRef = useRef<HTMLDivElement>(null);
  const clockTextRef = useRef<HTMLSpanElement>(null);

  const activeIdxRef = useRef(DEFAULT_LAYER_INDEX);
  const autoPlayRef = useRef(true);
  const reducedMotionRef = useRef(false);

  const hrRef = useRef(START_HOUR.light);
  const targetMxRef = useRef(0.62);
  const targetMyRef = useRef(0.625);
  const smoothBandYRef = useRef(DEFAULT_LAYER_INDEX);

  const effectiveAutoPlay = autoPlay && !reducedMotion;

  useEffect(() => {
    hrRef.current = START_HOUR[theme];
  }, [theme]);

  useEffect(() => {
    autoPlayRef.current = effectiveAutoPlay;
  }, [effectiveAutoPlay]);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => {
      reducedMotionRef.current = mq.matches;
      setReducedMotion(mq.matches);
    };
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  const switchToLayer = (nextIdx: number) => {
    if (nextIdx === activeIdxRef.current || !layers[nextIdx]) return;
    activeIdxRef.current = nextIdx;
    setActiveIdx(nextIdx);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    const section = sectionRef.current;
    if (!section) return;
    const rect = section.getBoundingClientRect();
    const mx = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const my = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
    targetMxRef.current = mx;
    targetMyRef.current = my;

    if (altPointerRef.current) {
      altPointerRef.current.style.top = `${my * 100}%`;
    }

    const target = e.target as HTMLElement | null;
    if (target?.closest("button, a")) return;

    // Zero-delay switch across all 4 vertical bands
    const nextIdx = Math.min(
      layers.length - 1,
      Math.max(0, Math.floor(my * layers.length))
    );
    switchToLayer(nextIdx);
  };

  useEffect(() => {
    const bgCanvas = bgCanvasRef.current;
    const section = sectionRef.current;
    const bgCtx = bgCanvas?.getContext("2d");
    if (!section || !bgCanvas || !bgCtx) return;

    let bgW = bgCanvas.clientWidth;
    let bgH = bgCanvas.clientHeight;
    syncCanvasSize(bgCanvas, bgCtx, bgW, bgH);

    const ro = new ResizeObserver(([entry]) => {
      bgW = entry.contentRect.width;
      bgH = entry.contentRect.height;
      syncCanvasSize(bgCanvas, bgCtx, bgW, bgH);
    });
    ro.observe(bgCanvas);

    let rafId = 0;
    let lastTs = performance.now();
    let lastDark: boolean | null = null;
    let lastClock = "";

    const loop = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
      lastTs = now;
      const isReduced = reducedMotionRef.current;

      if (autoPlayRef.current && !isReduced) {
        hrRef.current = (hrRef.current + dt * 0.28) % 24;
      }

      const bandAlpha = isReduced ? 1 : 1 - Math.exp(-32 * dt);
      smoothBandYRef.current +=
        (activeIdxRef.current - smoothBandYRef.current) * bandAlpha;

      const sky = interpolateSky(hrRef.current);

      if (sky.dark !== lastDark) {
        lastDark = sky.dark;
        section.dataset.sky = sky.dark ? "night" : "day";
      }

      // Sky-paper vertical gradient
      const grad = bgCtx.createLinearGradient(0, 0, 0, bgH);
      grad.addColorStop(0, sky.topRgb);
      grad.addColorStop(0.58, sky.bottomRgb);
      grad.addColorStop(1, sky.dark ? "rgb(34, 42, 60)" : "rgb(246, 228, 204)");
      bgCtx.fillStyle = grad;
      bgCtx.fillRect(0, 0, bgW, bgH);

      // Lee waves: logarithmic vertical pressure spacing (sparse aloft -> dense surface)
      const cx = targetMxRef.current * bgW;
      const cy = targetMyRef.current * bgH;
      const t = isReduced ? 1.2 : now * 0.001;
      const stepX = bgW > 900 ? 7 : 5;
      const bandCenterY =
        ((smoothBandYRef.current + 0.5) / Math.max(1, layers.length)) * bgH;
      const accentRgb = sky.dark ? "245, 166, 35" : "232, 76, 34";
      const baseRgb = sky.dark ? "243, 244, 242" : "17, 28, 38";

      for (let r = 0; r < LEE_WAVE_ROWS; r++) {
        const frac = r / (LEE_WAVE_ROWS - 1);
        const baseY = 22 + Math.pow(frac, 1.3) * (bgH - 42);
        const cursorBoost = Math.exp(-Math.abs(baseY - cy) / (bgH * 0.14));
        const bandBoost = Math.exp(
          -Math.abs(baseY - bandCenterY) / (bgH * 0.16)
        );
        const boost = Math.max(cursorBoost, bandBoost * 0.55);

        bgCtx.beginPath();
        for (let x = 0; x <= bgW + stepX; x += stepX) {
          const dx = x - cx;
          // Asymmetric lee-wave envelope trailing downwind to the right
          const env =
            dx < 0
              ? Math.exp(-(dx * dx) / (bgW * bgW * 0.012))
              : Math.exp(-(dx * dx) / (bgW * bgW * 0.055));
          const crest =
            env *
            (10 + boost * 38) *
            (0.62 + 0.38 * Math.cos(dx * 0.055 - t * 2.1 + r * 0.22));
          const drift =
            Math.sin(x * 0.009 + t * 0.55 + r * 0.35) * (2.2 + frac * 1.8);
          const y = baseY - crest + drift;
          if (x === 0) bgCtx.moveTo(x, y);
          else bgCtx.lineTo(x, y);
        }

        const isHot = cursorBoost > 0.54;
        bgCtx.strokeStyle = isHot
          ? `rgba(${accentRgb}, ${0.42 + cursorBoost * 0.46})`
          : `rgba(${baseRgb}, ${0.12 + frac * 0.32 + bandBoost * 0.08})`;
        bgCtx.lineWidth = isHot ? 1.65 : 0.9 + frac * 0.3;
        bgCtx.stroke();
      }

      if (clockTextRef.current) {
        const minutes = Math.floor(hrRef.current * 60);
        const hh = String(Math.floor(minutes / 60)).padStart(2, "0");
        const mm = String(minutes % 60).padStart(2, "0");
        const mode = autoPlayRef.current && !isReduced ? "AUTO" : "HOLD";
        const clockStr = `${mode} · ${hh}:${mm}`;
        if (clockStr !== lastClock) {
          lastClock = clockStr;
          clockTextRef.current.textContent = clockStr;
        }
      }

      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, [layers.length]);

  const currentLayer = layers[activeIdx] ?? layers[DEFAULT_LAYER_INDEX];
  return (
    <section
      id="landing"
      ref={sectionRef}
      onPointerMove={handlePointerMove}
      className="atmospheric-hero border-primary relative flex min-h-[532px] flex-col overflow-hidden border-b-2 select-none sm:min-h-[516px]"
    >
      <canvas
        ref={bgCanvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 h-full w-full"
      />

      {/* Right-edge altitude gauge rail with 1:1 cursor diamond */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-14 right-2.5 bottom-12 z-20 flex w-3.5 flex-col items-end justify-between"
      >
        <div
          style={{ backgroundColor: "var(--hero-fg)" }}
          className="absolute top-0 right-[3px] bottom-0 w-px opacity-26"
        />
        {layers.map((layer, idx) => (
          <div
            key={layer.id}
            className="relative flex w-full flex-1 items-center justify-end"
          >
            <span
              style={{
                backgroundColor:
                  idx === activeIdx ? "var(--hero-accent)" : "var(--hero-fg)",
              }}
              className={
                "block transition-[width,opacity] duration-100 " +
                (idx === activeIdx
                  ? "h-[2px] w-3.5 opacity-100"
                  : "h-px w-1.5 opacity-32")
              }
            />
          </div>
        ))}
        <div
          ref={altPointerRef}
          style={{
            borderColor: "var(--hero-accent)",
            backgroundColor: "var(--hero-inv)",
            top: "62.5%",
          }}
          className="absolute -right-[1px] size-2.5 -translate-y-1/2 rotate-45 border-[1.5px]"
        />
      </div>

      <div className="relative z-10 flex flex-1 flex-col py-5 pr-10 pl-6 md:py-7 md:pr-14 md:pl-12">
        {/* Atmospheric utility bar */}
        <div
          style={{ borderColor: "var(--hero-fg)" }}
          className="flex items-center justify-between border-b-[1.5px] pb-3 font-mono text-[10px] tracking-[0.12em] uppercase md:text-xs"
        >
          <span className="truncate pr-4 opacity-85">
            {operatorName} {"//"} {currentLayer.hpa}
          </span>
          <button
            type="button"
            onClick={() =>
              setPlaybackOverrides((previous) => ({
                ...previous,
                [theme]: !autoPlay,
              }))
            }
            disabled={reducedMotion}
            style={{ borderColor: "var(--hero-fg)" }}
            className="inline-flex cursor-pointer items-center gap-2 border px-2.5 py-1 font-mono text-[10px] tracking-[0.08em] uppercase transition-opacity duration-150 hover:opacity-78 disabled:cursor-not-allowed disabled:opacity-60"
            aria-label={
              effectiveAutoPlay
                ? "Pause atmospheric day-night cycle"
                : "Resume atmospheric day-night cycle"
            }
          >
            <span
              style={{ backgroundColor: "var(--hero-accent)" }}
              className={
                "inline-block size-1.5 rounded-full " +
                (effectiveAutoPlay ? "motion-safe:animate-pulse" : "opacity-45")
              }
            />
            <span ref={clockTextRef}>AUTO · 09:24</span>
          </button>
        </div>

        <div className="mx-auto grid w-full max-w-[620px] flex-1 items-center pt-8 pb-14 md:pt-12 md:pb-16">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-[78px_1fr] sm:items-stretch sm:gap-5">
            <div
              data-layer-spine
              role="tablist"
              aria-label="Atmospheric engineering layers"
              style={{
                borderColor: "var(--hero-fg)",
                backgroundColor: "var(--hero-card-bg)",
              }}
              className="grid grid-cols-4 border-[1.5px] sm:flex sm:flex-col"
            >
              {layers.map((layer, idx) => {
                const isActive = idx === activeIdx;
                const shortName =
                  layer.pill.split(" ").slice(1).join(" ") || layer.pill;
                return (
                  <button
                    key={layer.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => switchToLayer(idx)}
                    onPointerEnter={() => switchToLayer(idx)}
                    style={{
                      borderColor: "var(--hero-fg)",
                      backgroundColor: isActive
                        ? "var(--hero-accent)"
                        : "transparent",
                      color: isActive
                        ? "var(--hero-active-text)"
                        : "var(--hero-fg)",
                    }}
                    className={
                      "flex flex-1 cursor-pointer flex-col items-center justify-center gap-0.5 border-r px-2 py-2.5 font-mono text-[10px] font-bold tracking-[0.06em] uppercase transition-[background-color,color,opacity] duration-100 last:border-r-0 sm:border-r-0 sm:border-b sm:last:border-b-0 " +
                      (isActive
                        ? "opacity-100"
                        : "opacity-72 hover:opacity-100")
                    }
                  >
                    <span>{shortName}</span>
                    <span className="text-[9px] font-medium opacity-80">
                      {layer.hpa}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-col justify-center gap-4">
              <div className="flex items-center gap-4 md:gap-5">
                {pictureUrl && (
                  <div
                    style={{
                      borderColor: "var(--hero-fg)",
                      boxShadow: "4px 4px 0 var(--hero-accent)",
                    }}
                    className="relative h-24 w-20 shrink-0 overflow-hidden border-[1.5px] bg-[#efe4ca] sm:h-28 sm:w-24 md:h-32 md:w-28"
                  >
                    <Image
                      src={pictureUrl}
                      alt={operatorName}
                      fill
                      priority
                      className="object-cover object-top"
                      sizes="(min-width: 768px) 112px, (min-width: 640px) 96px, 80px"
                    />
                    <div className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-[#111c26]/85 px-1.5 py-0.5 font-mono text-[9px] font-bold tracking-[0.08em] text-[#fff7db] uppercase">
                      <span>{location ? location.split(",")[0] : "IN"}</span>
                      <span>{currentLayer.hpa.replace(" hPa", "")}</span>
                    </div>
                  </div>
                )}

                <div
                  key={`head-${currentLayer.id}`}
                  className="motion-safe:animate-in motion-safe:slide-in-from-bottom-1 min-w-0 duration-100 ease-out"
                >
                  <p
                    style={{ color: "var(--hero-accent)" }}
                    className="mb-1.5 font-mono text-[10px] font-bold tracking-[0.12em] uppercase md:text-[11px]"
                  >
                    {operatorName} · {currentLayer.kicker.split("·")[0]?.trim()}
                  </p>
                  <h1 className="font-sans text-[clamp(1.5rem,6.5vw,2.25rem)] leading-[0.86] font-black tracking-tighter break-words uppercase sm:text-5xl lg:text-6xl">
                    {currentLayer.titleLines[0]}
                    <br />
                    {currentLayer.titleLines[1]}
                  </h1>
                </div>
              </div>

              <p
                key={`desc-${currentLayer.id}`}
                className="motion-safe:animate-in motion-safe:slide-in-from-bottom-1 max-w-lg text-sm leading-snug font-semibold opacity-90 duration-100 ease-out md:text-base"
              >
                {currentLayer.desc}
              </p>

              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <Link
                  href={currentLayer.ctaHref}
                  style={{
                    borderColor: "var(--hero-fg)",
                    backgroundColor: "var(--hero-fg)",
                    color: "var(--hero-inv)",
                  }}
                  className="inline-flex items-center justify-center border-[1.5px] px-4 py-2.5 font-mono text-xs font-bold tracking-[0.09em] uppercase transition-opacity duration-100 hover:opacity-85"
                >
                  {currentLayer.ctaLabel}
                </Link>
                {resumeUrl && (
                  <ResumeDownloadButton
                    href={resumeUrl}
                    className="inline-flex items-center justify-center border-[1.5px] border-current bg-transparent px-4 py-2.5 font-mono text-xs font-bold tracking-[0.09em] uppercase transition-opacity duration-100 hover:opacity-75"
                  >
                    <span>Resume [PDF]</span>
                  </ResumeDownloadButton>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Footer telemetry bar */}
        <div
          style={{ borderColor: "var(--hero-fg)" }}
          className="flex flex-wrap items-center justify-between gap-2 border-t pt-3 font-mono text-[10px] tracking-[0.1em] uppercase opacity-82 md:text-[11px]"
        >
          <span>LIVE · {currentLayer.hpa}</span>
          <span>
            SKY CYCLE:{" "}
            {reducedMotion ? "REDUCED MOTION" : autoPlay ? "AUTO" : "PAUSED"}
          </span>
        </div>
      </div>

      <ScrollIndicator />
    </section>
  );
}
