import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Boxes,
  DollarSign,
  CalendarClock,
  Map,
  BarChart3,
  ShieldCheck,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

type Module = {
  key: string;
  title: string;
  route: string;
  icon: React.ReactNode;
};

function clamp(n: number, a: number, b: number) {
  return Math.max(a, Math.min(b, n));
}

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

/** Normaliza 0..1 con ventana [start..end] */
function progress01(x: number, start: number, end: number) {
  if (end <= start) return x >= end ? 1 : 0;
  return clamp((x - start) / (end - start), 0, 1);
}

export default function Home() {
  const nav = useNavigate();

  // ---- Assets (ajusta si cambias nombres/carpetas)
  const heroVideoSrc = "/resources/landing/hero.mp4";
  const heroPosterSrc = "/resources/landing/hero_poster.jpg";
  const gpLogoSrc = "/resources/grupogp_logo.jpg";

  // =============================
  // 🎬 CINEMATIC LOADER TUNING
  // =============================
  // Mínimo que se mostrará el loader (aunque el video cargue rápido)
  const LOADER_MIN_MS = 1800; // antes era ~220ms: ahora más “emocional” sin desesperar
  // Multiplicador de velocidad de incremento (menor = más lento)
  const PROGRESS_SPEED_MULT = 0.78; // 1.0 = normal, 0.7-0.85 = “un poquito más lento”

  const modules: Module[] = useMemo(
    () => [
      {
        key: "project-progress",
        title: "PROJECT PROGRESS",
        route: "/project-progress",
        icon: <Boxes className="h-5 w-5" />,
      },
      {
        key: "budget",
        title: "BUDGET",
        route: "/budget",
        icon: <DollarSign className="h-5 w-5" />,
      },
      {
        key: "financials",
        title: "FINANCIALS",
        route: "/financials",
        icon: <BarChart3 className="h-5 w-5" />,
      },
      {
        key: "site-logistics",
        title: "SITE LOGISTICS",
        route: "/site-logistics",
        icon: <Map className="h-5 w-5" />,
      },
      {
        key: "timeplan",
        title: "TIMEPLAN / MILESTONES",
        route: "/timeplan", // ✅ ruta correcta vs App.tsx
        icon: <CalendarClock className="h-5 w-5" />,
      },
      {
        key: "safety",
        title: "SAFETY",
        route: "/safety",
        icon: <ShieldCheck className="h-5 w-5" />,
      },
    ],
    []
  );

  // ---- Loader
  const [isLoading, setIsLoading] = useState(true);
  const [progress, setProgress] = useState(0);

  // 🎬 Intro drama controls
  // reveal = 0..1: controla “se va revelando el fondo”
  const [reveal, setReveal] = useState(0);
  // flash = 0..1: destello corto inicial
  const [flash, setFlash] = useState(1);

  // ---- Video scrub
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const [videoReady, setVideoReady] = useState(false);
  const [videoDuration, setVideoDuration] = useState(0);

  // ---- Chapters refs (para calcular progreso por capítulo)
  const chapter1Ref = useRef<HTMLDivElement | null>(null); // video
  const chapter2Ref = useRef<HTMLDivElement | null>(null); // poster + charts

  // ---- Scroll state
  const [scrollY, setScrollY] = useState(0);

  // =============================
  // Loading: simulación más lenta + mínimo tiempo visible
  // =============================
  const loaderStartRef = useRef<number>(Date.now());

  useEffect(() => {
    loaderStartRef.current = Date.now();

    let alive = true;
    let t = 0;

    const tick = () => {
      if (!alive) return;
      t += 1;

      setProgress((p) => {
        // antes: subía más rápido; ahora aplicamos PROGRESS_SPEED_MULT
        const incBase =
          p < 30 ? 2.2 : p < 70 ? 1.2 : p < 88 ? 0.6 : 0.25;

        const next = p < 92 ? p + incBase * PROGRESS_SPEED_MULT : 92;
        return clamp(next, 0, 92);
      });

      // Mantén vivo el tick durante aprox 3-4s máximo (no infinito)
      if (t < 160) setTimeout(tick, 34);
    };

    tick();
    return () => {
      alive = false;
    };
  }, []);

  // 🎬 Reveal/Flash animation while loading
  useEffect(() => {
    let raf = 0;
    let start = performance.now();

    // flash: cae rápido en los primeros ~350ms
    const flashDur = 360;

    // reveal: sube progresivo mientras progress avanza
    const loop = (now: number) => {
      const dt = now - start;

      // flash decay
      const f = 1 - clamp(dt / flashDur, 0, 1);
      setFlash(f);

      // reveal follows progress but eased
      const p = clamp(progress / 100, 0, 1);
      const eased = 1 - Math.pow(1 - p, 2.8);
      setReveal(eased);

      if (isLoading) raf = requestAnimationFrame(loop);
    };

    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [progress, isLoading]);

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;

    const finishLoader = () => {
      const elapsed = Date.now() - loaderStartRef.current;
      const wait = Math.max(0, LOADER_MIN_MS - elapsed);

      // completa a 100% y cierra después del mínimo
      setProgress(100);
      setTimeout(() => setIsLoading(false), wait + 200);
    };

    const onLoadedMeta = () => {
      setVideoReady(true);
      setVideoDuration(Number.isFinite(v.duration) ? v.duration : 0);
      finishLoader();
    };

    const onError = () => {
      // si falla video igual cerramos loader para demo
      finishLoader();
    };

    v.addEventListener("loadedmetadata", onLoadedMeta);
    v.addEventListener("error", onError);
    v.load();

    return () => {
      v.removeEventListener("loadedmetadata", onLoadedMeta);
      v.removeEventListener("error", onError);
    };
  }, []);

  // Scroll listener
  useEffect(() => {
    const onScroll = () => setScrollY(window.scrollY || 0);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Capítulo 1: scroll -> video.currentTime
  useEffect(() => {
    const v = videoRef.current;
    const wrap = chapter1Ref.current;
    if (!v || !wrap) return;

    const update = () => {
      rafRef.current = null;
      if (!videoReady || !videoDuration) return;

      const viewportH = window.innerHeight;

      const top = wrap.offsetTop;
      const totalScrollable = wrap.scrollHeight - viewportH;
      const scrolled = window.scrollY - top;
      const p =
        totalScrollable > 0 ? clamp(scrolled / totalScrollable, 0, 1) : 0;

      const targetTime = p * videoDuration;
      const current = v.currentTime || 0;
      const eased = current + (targetTime - current) * 0.18;
      v.currentTime = eased;
    };

    const onScroll = () => {
      if (rafRef.current != null) return;
      rafRef.current = requestAnimationFrame(update);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    return () => {
      window.removeEventListener("scroll", onScroll);
      if (rafRef.current != null) cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    };
  }, [videoReady, videoDuration]);

  // ---- Capítulo 2: calcular progreso local para animaciones (charts)
  const chapter2Local = useMemo(() => {
    const el = chapter2Ref.current;
    if (!el) return { p: 0, top: 0, h: 1 };

    const viewportH = typeof window !== "undefined" ? window.innerHeight : 900;
    const top = el.offsetTop;
    const totalScrollable = el.scrollHeight - viewportH;
    const scrolled = scrollY - top;
    const p = totalScrollable > 0 ? clamp(scrolled / totalScrollable, 0, 1) : 0;

    return { p, top, h: totalScrollable };
  }, [scrollY]);

  // ---- Animaciones de charts (secuenciales)
  const barIn = progress01(chapter2Local.p, 0.10, 0.35);
  const donutIn = progress01(chapter2Local.p, 0.45, 0.75);

  const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);

  const barT = easeOut(barIn);
  const donutT = easeOut(donutIn);

  // ---- Datos demo (POC)
  const bars = useMemo(
    () => [
      { label: "Architecture", value: 78 },
      { label: "Structure", value: 49 },
      { label: "MEP", value: 47 },
    ],
    []
  );

  const donut = useMemo(
    () => ({
      completed: 30,
      inProgress: 15,
      pending: 55,
    }),
    []
  );

  const donutTotal = donut.completed + donut.inProgress + donut.pending;
  const donutPct = (n: number) => (donutTotal ? (n / donutTotal) * 100 : 0);

  const c1 = donutPct(donut.completed);
  const c2 = donutPct(donut.inProgress);

  const donutStroke = 14;
  const donutR = 44;
  const donutC = 2 * Math.PI * donutR;

  const seg1 = (donutC * c1) / 100;
  const seg2 = (donutC * c2) / 100;
  const seg3 = donutC - seg1 - seg2;

  // =============================
  // 🎬 Cinematic overlay styles
  // =============================
  const revealOpacity = clamp(reveal, 0, 1);
  const revealBlur = lerp(10, 0, revealOpacity);
  const revealScale = lerp(1.02, 1.0, revealOpacity);

  // scanline travels while loading
  const scanY = lerp(-30, 110, clamp(progress / 100, 0, 1));

  return (
    <div className="relative min-h-screen bg-black">
      {/* LOADING OVERLAY (cinematic) */}
      {isLoading && (
        <div className="fixed inset-0 z-[999] overflow-hidden bg-[#050b16]">
          {/* Poster detrás (reveal) */}
          <div className="absolute inset-0">
            <img
              src={heroPosterSrc}
              alt="Loading Poster"
              className="h-full w-full object-cover"
              style={{
                opacity: lerp(0.15, 0.95, revealOpacity),
                filter: `blur(${revealBlur}px) saturate(${lerp(
                  0.85,
                  1.05,
                  revealOpacity
                )})`,
                transform: `scale(${revealScale})`,
                transition: "opacity 250ms linear",
              }}
            />
            {/* Vignette + drama */}
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(0,0,0,0.10),rgba(0,0,0,0.75))]" />
            <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/15 to-black/70" />

            {/* Flash inicial (destello) */}
            <div
              className="absolute inset-0"
              style={{
                background:
                  "radial-gradient(circle at center, rgba(255,255,255,0.30), rgba(255,255,255,0.0) 55%)",
                opacity: flash,
                mixBlendMode: "screen",
                transition: "opacity 120ms linear",
              }}
            />

            {/* Scanline (muy leve) */}
            <div
              className="absolute left-0 right-0 h-24"
              style={{
                top: `${scanY}%`,
                background:
                  "linear-gradient(to bottom, rgba(255,255,255,0.0), rgba(255,255,255,0.08), rgba(255,255,255,0.0))",
                opacity: 0.55,
                filter: "blur(0.2px)",
                mixBlendMode: "overlay",
              }}
            />

            {/* Grain opcional (sin librerías) */}
            <div
              className="absolute inset-0 opacity-[0.07]"
              style={{
                backgroundImage:
                  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='120'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='120' height='120' filter='url(%23n)' opacity='.35'/%3E%3C/svg%3E\")",
                backgroundSize: "160px 160px",
                mixBlendMode: "overlay",
              }}
            />
          </div>

          {/* Loader UI */}
          <div className="relative z-10 flex h-full w-full items-center justify-center">
            <div className="w-[min(720px,92vw)]">
              <div className="mb-5 flex items-center justify-center gap-3">
                <div className="rounded-3xl bg-black/30 p-3 backdrop-blur-xl ring-1 ring-white/10">
                  <img src={gpLogoSrc} alt="Grupo GP" className="h-10 w-auto" />
                </div>
              </div>

              <div className="mb-3 text-center text-[12px] font-semibold tracking-[0.22em] text-white/85">
                LOADING EXPERIENCE
              </div>

              <div className="h-2.5 w-full overflow-hidden rounded-full bg-white/12">
                <div
                  className="h-full rounded-full bg-white transition-[width] duration-200"
                  style={{ width: `${progress}%` }}
                />
              </div>

              <div className="mt-3 flex items-center justify-between text-xs text-white/70">
                <span>GP • Digital Immersive Twin (POC)</span>
                <span>{Math.round(progress)}%</span>
              </div>

              <div className="mt-6 text-center text-[11px] text-white/55">
                Preparing immersive session • rendering story layers • syncing KPIs
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =========================
          CHAPTER 1: VIDEO (scroll-scrub)
         ========================= */}
      <div ref={chapter1Ref} className="relative">
        <div className="sticky top-0 h-screen w-screen overflow-hidden">
          {/* video */}
          <video
            ref={videoRef}
            className="absolute inset-0 h-full w-full object-cover"
            src={heroVideoSrc}
            poster={heroPosterSrc}
            muted
            playsInline
            preload="auto"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/55 via-black/15 to-black/55" />

          {/* GP logo en header top-left */}
          <div className="absolute left-6 top-6 z-30">
            <div className="rounded-3xl bg-black/35 p-3 backdrop-blur-xl ring-1 ring-white/10">
              <img src={gpLogoSrc} alt="Grupo GP" className="h-12 w-auto" />
            </div>
          </div>

          {/* TOP CENTER MODULE BAR */}
          <div className="absolute left-1/2 top-6 z-30 w-[min(1100px,92vw)] -translate-x-1/2">
            <div className="rounded-3xl bg-black/55 p-3 backdrop-blur-xl ring-1 ring-white/10">
              <div className="flex flex-wrap items-center justify-center gap-2">
                {modules.map((m) => (
                  <button
                    key={m.key}
                    onClick={() => nav(m.route)}
                    className="group flex items-center gap-2 rounded-2xl bg-[#0b2a6f]/85 px-4 py-2 text-xs font-extrabold text-white shadow-sm ring-1 ring-white/10 transition hover:bg-[#0b2a6f] hover:ring-white/20"
                    type="button"
                  >
                    <span className="opacity-95">{m.icon}</span>
                    <span className="tracking-wide">{m.title}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Corner label */}
          <div className="absolute right-6 top-6 z-30 hidden md:block">
            <div className="rounded-2xl bg-white/8 px-4 py-3 text-xs font-semibold text-white/80 backdrop-blur ring-1 ring-white/10">
              GP CONSTRUCCIÓN • VOLVO MX
            </div>
          </div>

          {/* Story hint */}
          <div className="absolute bottom-8 left-1/2 z-30 w-[min(980px,92vw)] -translate-x-1/2">
            <div className="rounded-3xl bg-black/45 p-6 text-white/90 backdrop-blur ring-1 ring-white/10">
              <div className="text-sm font-extrabold tracking-wide">
                DIGITAL IMMERSIVE TWIN (POC)
              </div>
              <div className="mt-2 text-xs leading-relaxed text-white/70">
                Scroll para navegar la historia del proyecto (adelante/atrás).
                Al terminar el video, continúa bajando para ver indicadores ejecutivos.
              </div>
            </div>
          </div>

          {/* Mouse hint */}
          <div className="absolute left-6 bottom-10 z-30 hidden lg:block">
            <div className="flex items-center gap-3 rounded-3xl bg-black/35 px-4 py-3 text-white/80 backdrop-blur ring-1 ring-white/10">
              <div className="h-10 w-7 rounded-full border border-white/30 bg-white/10">
                <div className="mx-auto mt-2 h-2 w-1 rounded bg-white/60" />
              </div>
              <div className="text-xs">
                <div className="font-extrabold tracking-wide">SCROLL</div>
                <div className="text-white/60">para avanzar la historia</div>
              </div>
            </div>
          </div>
        </div>

        {/* Longitud capítulo 1 */}
        <div className="h-[300vh]" />
      </div>

      {/* =========================
          CHAPTER 2: POSTER + CHARTS (secuencial)
         ========================= */}
      <div ref={chapter2Ref} className="relative">
        <div className="sticky top-0 h-screen w-screen overflow-hidden">
          {/* Poster full page */}
          <img
            src={heroPosterSrc}
            alt="Hero Poster"
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/25 via-transparent to-black/45" />

          {/* Charts overlay */}
          <div className="absolute inset-0 z-20">
            <div className="mx-auto h-full w-[min(1200px,92vw)] px-4">
              <div className="relative h-full">
                {/* BAR CHART */}
                <div
                  className="absolute left-6 top-[22%] w-[min(420px,86vw)]"
                  style={{
                    opacity: barT,
                    transform: `translateY(${lerp(18, 0, barT)}px)`,
                  }}
                >
                  <div className="rounded-3xl bg-black/25 p-5 backdrop-blur-xl ring-1 ring-white/10">
                    <div className="mb-3 text-xs font-extrabold tracking-wide text-white/90">
                      ADVANCE BY DISCIPLINE (WEEK)
                    </div>

                    <div className="space-y-3">
                      {bars.map((b) => (
                        <div key={b.label}>
                          <div className="flex items-center justify-between text-xs text-white/80">
                            <span className="font-semibold">{b.label}</span>
                            <span className="font-extrabold">{b.value}%</span>
                          </div>
                          <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-white/10">
                            <div
                              className="h-full rounded-full bg-white/80"
                              style={{ width: `${b.value}%` }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="mt-4 text-[11px] text-white/60">
                      Demo data • valores temporales para storytelling.
                    </div>
                  </div>
                </div>

                {/* DONUT CHART */}
                <div
                  className="absolute right-6 top-[52%] w-[min(380px,86vw)]"
                  style={{
                    opacity: donutT,
                    transform: `translateY(${lerp(18, 0, donutT)}px)`,
                  }}
                >
                  <div className="rounded-3xl bg-black/25 p-5 backdrop-blur-xl ring-1 ring-white/10">
                    <div className="mb-3 text-xs font-extrabold tracking-wide text-white/90">
                      GENERAL STATUS
                    </div>

                    <div className="flex items-center gap-5">
                      <svg width="120" height="120" viewBox="0 0 120 120">
                        <g transform="translate(60,60) rotate(-90)">
                          <circle
                            r={donutR}
                            cx="0"
                            cy="0"
                            fill="none"
                            stroke="rgba(255,255,255,0.12)"
                            strokeWidth={donutStroke}
                          />
                          <circle
                            r={donutR}
                            cx="0"
                            cy="0"
                            fill="none"
                            stroke="rgba(255,255,255,0.92)"
                            strokeWidth={donutStroke}
                            strokeDasharray={`${seg1 * donutT} ${donutC}`}
                            strokeLinecap="round"
                          />
                          <circle
                            r={donutR}
                            cx="0"
                            cy="0"
                            fill="none"
                            stroke="rgba(255,255,255,0.55)"
                            strokeWidth={donutStroke}
                            strokeDasharray={`${seg2 * donutT} ${donutC}`}
                            strokeDashoffset={-seg1}
                            strokeLinecap="round"
                          />
                          <circle
                            r={donutR}
                            cx="0"
                            cy="0"
                            fill="none"
                            stroke="rgba(255,255,255,0.22)"
                            strokeWidth={donutStroke}
                            strokeDasharray={`${seg3 * donutT} ${donutC}`}
                            strokeDashoffset={-(seg1 + seg2)}
                            strokeLinecap="round"
                          />
                        </g>

                        <text
                          x="60"
                          y="58"
                          textAnchor="middle"
                          fontSize="16"
                          fontWeight="800"
                          fill="rgba(255,255,255,0.95)"
                        >
                          {Math.round(donut.completed)}%
                        </text>
                        <text
                          x="60"
                          y="75"
                          textAnchor="middle"
                          fontSize="10"
                          fontWeight="700"
                          fill="rgba(255,255,255,0.65)"
                        >
                          Completed
                        </text>
                      </svg>

                      <div className="space-y-2 text-xs text-white/80">
                        <div className="flex items-center justify-between gap-6">
                          <span className="flex items-center gap-2">
                            <span className="h-2 w-2 rounded-full bg-white/90" />
                            Completed
                          </span>
                          <span className="font-extrabold">{donut.completed}%</span>
                        </div>

                        <div className="flex items-center justify-between gap-6">
                          <span className="flex items-center gap-2">
                            <span className="h-2 w-2 rounded-full bg-white/55" />
                            In progress
                          </span>
                          <span className="font-extrabold">{donut.inProgress}%</span>
                        </div>

                        <div className="flex items-center justify-between gap-6">
                          <span className="flex items-center gap-2">
                            <span className="h-2 w-2 rounded-full bg-white/25" />
                            Pending
                          </span>
                          <span className="font-extrabold">{donut.pending}%</span>
                        </div>

                        <div className="pt-2 text-[11px] text-white/60">
                          Demo data • sin fondo blanco.
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Caption */}
                <div className="absolute bottom-10 left-1/2 w-[min(980px,92vw)] -translate-x-1/2">
                  <div className="rounded-3xl bg-black/35 p-5 text-white/85 backdrop-blur-xl ring-1 ring-white/10">
                    <div className="text-xs font-extrabold tracking-wide">
                      EXECUTIVE SNAPSHOT (SCROLL-REVEAL)
                    </div>
                    <div className="mt-2 text-xs text-white/65">
                      Los KPIs aparecen secuencialmente conforme avanza el scroll para reforzar el storytelling.
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Header bar fijo */}
          <div className="absolute left-6 top-6 z-30">
            <div className="rounded-3xl bg-black/35 p-3 backdrop-blur-xl ring-1 ring-white/10">
              <img src={gpLogoSrc} alt="Grupo GP" className="h-12 w-auto" />
            </div>
          </div>

          <div className="absolute left-1/2 top-6 z-30 w-[min(1100px,92vw)] -translate-x-1/2">
            <div className="rounded-3xl bg-black/55 p-3 backdrop-blur-xl ring-1 ring-white/10">
              <div className="flex flex-wrap items-center justify-center gap-2">
                {modules.map((m) => (
                  <button
                    key={m.key}
                    onClick={() => nav(m.route)}
                    className="group flex items-center gap-2 rounded-2xl bg-[#0b2a6f]/85 px-4 py-2 text-xs font-extrabold text-white shadow-sm ring-1 ring-white/10 transition hover:bg-[#0b2a6f] hover:ring-white/20"
                    type="button"
                  >
                    <span className="opacity-95">{m.icon}</span>
                    <span className="tracking-wide">{m.title}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="h-[260vh]" />
      </div>

      {/* cierre */}
      <div className="flex h-[35vh] items-center justify-center bg-black">
        <div className="w-[min(980px,92vw)] rounded-3xl bg-white/6 p-6 text-center text-white/80 ring-1 ring-white/10">
          <div className="text-sm font-extrabold tracking-wide">END OF LANDING</div>
          <div className="mt-2 text-xs text-white/60">
            Siguiente iteración: “chapters” con títulos por sección, métricas reales y CTA contextual.
          </div>
        </div>
      </div>
    </div>
  );
}
