"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import {
  interpolateSky,
  type AtmosphericLayer,
} from "@/components/home/atmospheric-layers";
import { ResumeDownloadButton } from "@/components/posthog-trackers";
import { ScrollIndicator } from "@/components/scroll-indicator";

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

function createCorrNoise() {
  return Array.from({ length: 24 * 12 }, (_, i) => {
    const x = Math.sin(i * 12.9898) * 43758.5453;
    return x - Math.floor(x) - 0.5;
  });
}

function createMeshPoints() {
  const pts: Array<{ x: number; y: number }> = [];
  for (let r = 0; r < 4; r++) {
    for (let col = 0; col < 7; col++) {
      pts.push({ x: (col + 0.5) / 7, y: (r + 0.5) / 4 });
    }
  }
  return pts;
}

const DEFAULT_LAYER_INDEX = 2; // 05KM CLOUD (500 hPa)
const LEE_WAVE_ROWS = 22;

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
  const [autoPlay, setAutoPlay] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);

  const sectionRef = useRef<HTMLElement>(null);
  const bgCanvasRef = useRef<HTMLCanvasElement>(null);
  const modelCanvasRef = useRef<HTMLCanvasElement>(null);
  const altPointerRef = useRef<HTMLDivElement>(null);
  const clockTextRef = useRef<HTMLSpanElement>(null);
  const footRightRef = useRef<HTMLSpanElement>(null);

  const activeIdxRef = useRef(DEFAULT_LAYER_INDEX);
  const activeModelRef = useRef<number>(
    layers[DEFAULT_LAYER_INDEX]?.modelIndex ?? 2
  );
  const autoPlayRef = useRef(true);
  const reducedMotionRef = useRef(false);

  const hrRef = useRef(9.4); // Start in crisp warm-paper daylight
  const targetMxRef = useRef(0.62);
  const targetMyRef = useRef(0.625);
  const smoothBandYRef = useRef(DEFAULT_LAYER_INDEX);

  const effectiveAutoPlay = autoPlay && !reducedMotion;

  useEffect(() => {
    autoPlayRef.current = effectiveAutoPlay;
    if (footRightRef.current) {
      footRightRef.current.textContent = reducedMotion
        ? "SKY CYCLE: REDUCED MOTION"
        : autoPlay
          ? "SKY CYCLE: AUTO"
          : "SKY CYCLE: PAUSED";
    }
  }, [autoPlay, effectiveAutoPlay, reducedMotion]);

  useEffect(() => {
    activeIdxRef.current = activeIdx;
    activeModelRef.current = layers[activeIdx]?.modelIndex ?? 2;
  }, [activeIdx, layers]);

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
    activeModelRef.current = layers[nextIdx].modelIndex;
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
    if (target?.closest("[data-layer-spine]")) return;

    // Zero-delay switch across all 4 vertical bands
    const nextIdx = Math.min(
      layers.length - 1,
      Math.max(0, Math.floor(my * layers.length))
    );
    switchToLayer(nextIdx);
  };

  useEffect(() => {
    const bgCanvas = bgCanvasRef.current;
    const modelCanvas = modelCanvasRef.current;
    const bgCtx = bgCanvas?.getContext("2d") ?? null;
    const modelCtx = modelCanvas?.getContext("2d") ?? null;
    if (!bgCanvas || !modelCanvas || !bgCtx || !modelCtx) return;

    let bgW = bgCanvas.clientWidth || 1200;
    let bgH = bgCanvas.clientHeight || 720;
    let mcW = modelCanvas.clientWidth || 360;
    let mcH = modelCanvas.clientHeight || 200;
    syncCanvasSize(bgCanvas, bgCtx, bgW, bgH);
    syncCanvasSize(modelCanvas, modelCtx, mcW, mcH);

    const ro = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width, height } = entry.contentRect;
        if (entry.target === bgCanvas) {
          bgW = width || 1200;
          bgH = height || 720;
          syncCanvasSize(bgCanvas, bgCtx, bgW, bgH);
        } else if (entry.target === modelCanvas) {
          mcW = width || 360;
          mcH = height || 200;
          syncCanvasSize(modelCanvas, modelCtx, mcW, mcH);
        }
      }
    });
    ro.observe(bgCanvas);
    ro.observe(modelCanvas);

    const corrNoise = createCorrNoise();
    const meshPts = createMeshPoints();
    const imuHist = Array.from(
      { length: 84 },
      () => 663 + (Math.random() - 0.5) * 160
    );
    let imuSmooth = 663;

    const drawModel = (
      ctx: CanvasRenderingContext2D,
      w: number,
      h: number,
      now: number,
      dark: boolean,
      advanceImu: boolean
    ) => {
      const fg = dark ? "#f3f4f2" : "#111111";
      const faint = dark ? "rgba(243,244,242,0.16)" : "rgba(17,17,17,0.14)";
      const accent = dark ? "#f5a623" : "#e84c22";
      const t = now * 0.001;
      ctx.clearRect(0, 0, w, h);

      const modelIdx = activeModelRef.current;

      if (modelIdx === 0) {
        const focus = Math.floor(t * 1.15) % meshPts.length;
        ctx.beginPath();
        ctx.strokeStyle = faint;
        ctx.lineWidth = 0.9;
        for (let i = 0; i < meshPts.length; i++) {
          for (let j = i + 1; j < meshPts.length; j++) {
            if (i === focus || j === focus) continue;
            const d = Math.hypot(
              meshPts[i].x - meshPts[j].x,
              meshPts[i].y - meshPts[j].y
            );
            if (d < 0.34) {
              ctx.moveTo(meshPts[i].x * w, meshPts[i].y * h);
              ctx.lineTo(meshPts[j].x * w, meshPts[j].y * h);
            }
          }
        }
        ctx.stroke();

        ctx.beginPath();
        ctx.strokeStyle = fg;
        ctx.lineWidth = 1.5;
        for (let j = 0; j < meshPts.length; j++) {
          if (j === focus) continue;
          const d = Math.hypot(
            meshPts[focus].x - meshPts[j].x,
            meshPts[focus].y - meshPts[j].y
          );
          if (d < 0.34) {
            ctx.moveTo(meshPts[focus].x * w, meshPts[focus].y * h);
            ctx.lineTo(meshPts[j].x * w, meshPts[j].y * h);
          }
        }
        ctx.stroke();

        meshPts.forEach((p, i) => {
          ctx.fillStyle = i === focus ? accent : fg;
          ctx.beginPath();
          ctx.arc(p.x * w, p.y * h, i === focus ? 4.2 : 2.1, 0, Math.PI * 2);
          ctx.fill();
        });
      } else if (modelIdx === 1) {
        const step = (Math.sin(t * 0.65) + 1) / 2;
        const noise = Math.pow(1 - step, 1.5);
        const cols = 24;
        const rows = 12;
        const cw = w / cols;
        const ch = h / rows;
        for (let r = 0; r < rows; r++) {
          for (let col = 0; col < cols; col++) {
            const nx = col / cols;
            const ny = r / rows;
            const base =
              Math.exp(-((nx - 0.35) ** 2 + (ny - 0.5) ** 2) * 12) * 0.85 +
              Math.exp(-((nx - 0.72) ** 2 + (ny - 0.45) ** 2) * 16) * 0.7;
            const n =
              corrNoise[(r * cols + col) % corrNoise.length] * noise * 0.65;
            const v = Math.max(0, Math.min(1, base + n));
            ctx.fillStyle = dark
              ? `rgba(243,244,242,${v * 0.7})`
              : `rgba(17,28,38,${v * 0.72})`;
            ctx.fillRect(col * cw, r * ch, cw + 0.5, ch + 0.5);
          }
        }
      } else if (modelIdx === 2) {
        const nodes = [
          { id: "WEB", x: 0.14, y: 0.5 },
          { id: "TRAEFIK", x: 0.42, y: 0.5 },
          { id: "TS", x: 0.68, y: 0.5 },
          { id: "PI", x: 0.88, y: 0.28 },
          { id: "DB", x: 0.88, y: 0.72 },
        ];
        const edges: Array<[number, number]> = [
          [0, 1],
          [1, 2],
          [2, 3],
          [2, 4],
        ];
        ctx.beginPath();
        ctx.strokeStyle = faint;
        ctx.lineWidth = 1.4;
        edges.forEach(([a, b]) => {
          ctx.moveTo(nodes[a].x * w, nodes[a].y * h);
          ctx.lineTo(nodes[b].x * w, nodes[b].y * h);
        });
        ctx.stroke();

        ctx.fillStyle = accent;
        edges.forEach(([a, b], i) => {
          const na = nodes[a];
          const nb = nodes[b];
          const u = (t * 0.45 + i * 0.25) % 1;
          ctx.beginPath();
          ctx.arc(
            (na.x + (nb.x - na.x) * u) * w,
            (na.y + (nb.y - na.y) * u) * h,
            3.2,
            0,
            Math.PI * 2
          );
          ctx.fill();
        });

        ctx.font = "700 8.5px ui-monospace, monospace";
        ctx.textAlign = "center";
        nodes.forEach((n) => {
          ctx.fillStyle = dark ? "#121a28" : "#fff7db";
          ctx.strokeStyle = fg;
          ctx.lineWidth = 1.2;
          ctx.fillRect(n.x * w - 24, n.y * h - 10, 48, 20);
          ctx.strokeRect(n.x * w - 24, n.y * h - 10, 48, 20);
          ctx.fillStyle = fg;
          ctx.fillText(n.id, n.x * w, n.y * h + 3);
        });
        ctx.textAlign = "left";
      } else {
        if (advanceImu) {
          const target =
            Math.random() < 0.03
              ? 1096 + Math.random() * 680
              : 663 + (Math.random() - 0.5) * 190;
          imuSmooth += (target - imuSmooth) * 0.28;
          imuHist.push(imuSmooth);
          imuHist.shift();
        }
        const mapY = (us: number) => h - 12 - ((us - 300) / 2200) * (h - 28);
        const p99Y = mapY(1096);
        ctx.strokeStyle = accent;
        ctx.globalAlpha = 0.7;
        ctx.setLineDash([3, 3]);
        ctx.beginPath();
        ctx.moveTo(0, p99Y);
        ctx.lineTo(w, p99Y);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.globalAlpha = 1;

        ctx.strokeStyle = fg;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        imuHist.forEach((us, i) => {
          const x = (i / (imuHist.length - 1)) * w;
          const y = mapY(us);
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        });
        ctx.stroke();
      }
    };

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
        const section = sectionRef.current;
        if (section) {
          section.style.setProperty("--hero-fg", sky.fg);
          section.style.setProperty("--hero-inv", sky.inv);
          section.style.setProperty(
            "--hero-card-bg",
            sky.dark ? "rgba(14, 21, 36, 0.62)" : "rgba(255, 247, 219, 0.72)"
          );
          section.style.setProperty(
            "--hero-accent",
            sky.dark ? "#f5a623" : "#e84c22"
          );
        }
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
        const hh = String(Math.floor(hrRef.current) % 24).padStart(2, "0");
        const mm = String(Math.floor((hrRef.current % 1) * 60)).padStart(
          2,
          "0"
        );
        const mode = autoPlayRef.current && !isReduced ? "AUTO" : "HOLD";
        const clockStr = `${mode} · ${hh}:${mm}`;
        if (clockStr !== lastClock) {
          lastClock = clockStr;
          clockTextRef.current.textContent = clockStr;
        }
      }

      drawModel(
        modelCtx,
        mcW,
        mcH,
        isReduced ? 1200 : now,
        sky.dark,
        !isReduced
      );
      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, [layers.length]);

  const currentLayer = layers[activeIdx] ?? layers[DEFAULT_LAYER_INDEX];
  const initialSky = interpolateSky(9.4);

  const heroStyle = {
    "--hero-fg": initialSky.fg,
    "--hero-inv": initialSky.inv,
    "--hero-card-bg": "rgba(255, 247, 219, 0.72)",
    "--hero-accent": "#e84c22",
    color: "var(--hero-fg)",
  } as CSSProperties;

  return (
    <section
      id="landing"
      ref={sectionRef}
      onPointerMove={handlePointerMove}
      style={heroStyle}
      className="border-primary relative flex min-h-[calc(100vh-58px)] flex-col overflow-hidden border-b-2 transition-colors duration-200 select-none md:min-h-[calc(100vh-74px)]"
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
            onClick={() => setAutoPlay((prev) => !prev)}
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
                (effectiveAutoPlay ? "animate-pulse" : "opacity-45")
              }
            />
            <span ref={clockTextRef}>AUTO · 09:24</span>
          </button>
        </div>

        {/* Two-column living hero body */}
        <div className="mx-auto grid w-full max-w-7xl flex-1 grid-cols-1 items-center gap-10 py-8 md:grid-cols-[1.15fr_0.85fr] md:gap-12 md:py-12">
          {/* Left Column: Altitude Spine + Portrait Masthead */}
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
                      color: isActive ? "#fff7db" : "var(--hero-fg)",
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
                    className="bg-canvas relative h-28 w-24 shrink-0 overflow-hidden border-[1.5px] md:h-32 md:w-28"
                  >
                    <Image
                      src={pictureUrl}
                      alt={operatorName}
                      fill
                      priority
                      className="object-cover object-top"
                      sizes="112px"
                    />
                    <div className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-[#111c26]/85 px-1.5 py-0.5 font-mono text-[9px] font-bold tracking-[0.08em] text-[#fff7db] uppercase">
                      <span>{location ? location.split(",")[0] : "IN"}</span>
                      <span>{currentLayer.hpa.replace(" hPa", "")}</span>
                    </div>
                  </div>
                )}

                <div
                  key={`head-${currentLayer.id}`}
                  className="animate-in slide-in-from-bottom-1 min-w-0 duration-100 ease-out"
                >
                  <p
                    style={{ color: "var(--hero-accent)" }}
                    className="mb-1.5 font-mono text-[10px] font-bold tracking-[0.12em] uppercase md:text-[11px]"
                  >
                    {operatorName} · {currentLayer.kicker.split("·")[0]?.trim()}
                  </p>
                  <h1 className="font-sans text-4xl leading-[0.86] font-black tracking-tighter uppercase sm:text-5xl lg:text-6xl">
                    {currentLayer.titleLines[0]}
                    <br />
                    {currentLayer.titleLines[1]}
                  </h1>
                </div>
              </div>

              <p
                key={`desc-${currentLayer.id}`}
                className="animate-in slide-in-from-bottom-1 max-w-lg text-sm leading-snug font-semibold opacity-90 duration-100 ease-out md:text-base"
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

          {/* Right Column */}
          <div
            style={{
              borderColor: "var(--hero-fg)",
              backgroundColor: "var(--hero-card-bg)",
            }}
            className="flex flex-col overflow-hidden border-[1.5px] shadow-[0_10px_24px_rgba(0,0,0,0.08)] backdrop-blur-[6px] transition-[background-color,border-color] duration-180"
          >
            <div
              style={{ borderColor: "var(--hero-fg)" }}
              className="flex items-center justify-between border-b-[1.5px] px-4 py-2.5 font-mono text-[11px] font-bold tracking-[0.1em] uppercase"
            >
              <span className="truncate pr-3">{currentLayer.cardTitle}</span>
              <span className="shrink-0">{currentLayer.hpa}</span>
            </div>

            <div
              style={{ borderColor: "var(--hero-fg)" }}
              className="relative h-44 border-b md:h-52"
            >
              <canvas
                ref={modelCanvasRef}
                aria-hidden="true"
                className="absolute inset-0 block h-full w-full"
              />
            </div>

            <div
              key={`rows-${currentLayer.id}`}
              className="animate-in slide-in-from-bottom-1 flex flex-col font-mono text-xs duration-100 ease-out md:text-[13px]"
            >
              {currentLayer.rows.map((row, i) => {
                const rowClass =
                  "flex items-center justify-between gap-3 px-4 py-3 " +
                  (i > 0 ? "border-t border-current/70" : "");

                if (row.href) {
                  return (
                    <Link
                      key={`${currentLayer.id}-${row.label}`}
                      href={row.href}
                      className={`${rowClass} group transition-opacity duration-100 hover:opacity-80`}
                    >
                      <span className="truncate font-semibold group-hover:underline">
                        {row.label}
                      </span>
                      <span className="shrink-0 text-[11px] opacity-70">
                        {row.meta}
                      </span>
                    </Link>
                  );
                }

                return (
                  <div
                    key={`${currentLayer.id}-${row.label}`}
                    className={rowClass}
                  >
                    <span className="truncate font-semibold">{row.label}</span>
                    <span className="shrink-0 text-[11px] opacity-70">
                      {row.meta}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Footer telemetry bar */}
        <div
          style={{ borderColor: "var(--hero-fg)" }}
          className="flex flex-wrap items-center justify-between gap-2 border-t pt-3 font-mono text-[10px] tracking-[0.1em] uppercase opacity-82 md:text-[11px]"
        >
          <span>LIVE · {currentLayer.hpa}</span>
          <span ref={footRightRef}>SKY CYCLE: AUTO</span>
        </div>
      </div>

      <ScrollIndicator />
    </section>
  );
}
