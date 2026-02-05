import { useEffect, useMemo, useRef, useState } from "react";
import DataOverlay from "./DataOverlay";
import type { VideoPair } from "../data/building";

type Props = {
  pair: VideoPair;
  /** índice global del segmento (0..N-1) */
  segmentIndex: number;
  /** altura del segmento en “pantallas” (ej 3.0 = 300vh). */
  screens?: number;
  /** callback para botón NEXT BUILDING (opcional) */
  onNextBuilding?: () => void;
  /** si quieres mostrar el botón en este segmento */
  showNextBuilding?: boolean;
};

function clamp01(v: number) {
  return Math.max(0, Math.min(1, v));
}

export default function ScrollVideoPair({
  pair,
  segmentIndex,
  screens = 3,
  onNextBuilding,
  showNextBuilding = false,
}: Props) {
  const sectionRef = useRef<HTMLDivElement | null>(null);
  const leftRef = useRef<HTMLVideoElement | null>(null);
  const rightRef = useRef<HTMLVideoElement | null>(null);

  const [durLeft, setDurLeft] = useState<number>(0);
  const [durRight, setDurRight] = useState<number>(0);
  const [progress, setProgress] = useState<number>(0);

  const duration = useMemo(() => {
    // usa el más “confiable” (si uno no carga, no rompe)
    return Math.max(durLeft || 0, durRight || 0);
  }, [durLeft, durRight]);

  useEffect(() => {
    const onScroll = () => {
      const el = sectionRef.current;
      if (!el) return;

      const rect = el.getBoundingClientRect();
      const viewportH = window.innerHeight;

      // progreso del scroll dentro del segmento: 0..1
      // el segmento mide (screens * viewportH)
      const total = screens * viewportH;
      const scrolled = clamp01((viewportH - rect.top) / total);
      setProgress(scrolled);

      if (!duration) return;

      const t = scrolled * duration;

      const vL = leftRef.current;
      const vR = rightRef.current;

      if (vL && isFinite(vL.duration) && vL.duration > 0) {
        // evita “saltos”: solo setea si difiere notable
        if (Math.abs((vL.currentTime || 0) - t) > 0.06) vL.currentTime = t;
      }
      if (vR && isFinite(vR.duration) && vR.duration > 0) {
        if (Math.abs((vR.currentTime || 0) - t) > 0.06) vR.currentTime = t;
      }
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [duration, screens]);

  return (
    <section
      ref={sectionRef}
      className="relative w-full"
      style={{ height: `${screens * 100}vh` }}
      data-seg={segmentIndex}
    >
      {/* sticky “cinema stage” */}
      <div className="sticky top-0 h-screen w-full bg-black">
        {/* top left logo bar area (simula tu UI con barra) */}
        <div className="absolute left-0 top-0 z-40 flex items-center gap-3 p-5">
          <img
            src="/resources/grupogp_logo.jpg"
            className="h-10 w-auto rounded-lg bg-black/30 p-2"
            alt="GP"
          />
          <div className="rounded-full bg-black/40 px-4 py-2 text-xs font-extrabold tracking-wide text-white/90 backdrop-blur">
            VIDEOBASED IMMERSIVE PROGRESS (POC)
          </div>
        </div>

        {/* titles over videos */}
        <div className="pointer-events-none absolute left-0 right-0 top-16 z-30 mx-auto w-[min(1400px,94vw)]">
          <div className="grid grid-cols-2 gap-3">
            <div className="text-center text-lg font-extrabold text-yellow-300 drop-shadow">
              {pair.labelLeft}
            </div>
            <div className="text-center text-lg font-extrabold text-yellow-300 drop-shadow">
              {pair.labelRight}
            </div>
          </div>
        </div>

        {/* video stage */}
        <div className="absolute inset-0 z-10 mx-auto w-[min(1600px,96vw)] pt-24">
          <div className="grid h-[70vh] grid-cols-2 gap-3">
            <div className="overflow-hidden rounded-3xl bg-black/40 shadow-2xl">
              <video
                ref={leftRef}
                src={pair.leftSrc}
                className="h-full w-full object-cover"
                muted
                playsInline
                preload="auto"
                onLoadedMetadata={(e) => {
                  const d = (e.currentTarget as HTMLVideoElement).duration || 0;
                  setDurLeft(d);
                }}
              />
            </div>

            <div className="overflow-hidden rounded-3xl bg-black/40 shadow-2xl">
              <video
                ref={rightRef}
                src={pair.rightSrc}
                className="h-full w-full object-cover"
                muted
                playsInline
                preload="auto"
                onLoadedMetadata={(e) => {
                  const d = (e.currentTarget as HTMLVideoElement).duration || 0;
                  setDurRight(d);
                }}
              />
            </div>
          </div>
        </div>

        {/* overlays aparecen al final del segmento */}
        <DataOverlay cards={pair.overlays} progress={progress} />

        {/* NEXT BUILDING button */}
        {showNextBuilding && onNextBuilding ? (
          <div className="absolute right-10 top-[62%] z-50">
            <button
              onClick={onNextBuilding}
              className="rounded-2xl bg-white px-6 py-4 text-lg font-extrabold text-slate-900 shadow-2xl hover:scale-[1.02] active:scale-[0.99]"
            >
              NEXT BUILDING →
            </button>
          </div>
        ) : null}

        {/* Scroll hint */}
        <div className="pointer-events-none absolute bottom-6 left-1/2 z-40 -translate-x-1/2">
          <div className="rounded-full bg-black/40 px-4 py-2 text-[11px] font-semibold text-white/80 backdrop-blur">
            Scroll para avanzar (segmento {segmentIndex + 1})
          </div>
        </div>
      </div>
    </section>
  );
}
