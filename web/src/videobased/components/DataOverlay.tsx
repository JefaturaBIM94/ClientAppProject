import type { OverlayCard } from "../data/building";

type Props = {
  cards?: OverlayCard[];
  /** 0..1 dentro del segmento actual (lo usamos para “aparecer poco a poco”) */
  progress: number;
};

function clamp01(v: number) {
  return Math.max(0, Math.min(1, v));
}

export default function DataOverlay({ cards, progress }: Props) {
  const p = clamp01(progress);

  // “cinema”: aparecen gradualmente conforme avanza el scroll del segmento
  const opacity = p < 0.55 ? 0 : (p - 0.55) / 0.45; // arranca después de la mitad
  const o = clamp01(opacity);

  if (!cards?.length) return null;

  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-0 z-30 pb-6">
      <div
        className="mx-auto w-[min(1200px,92vw)] rounded-3xl bg-black/40 p-4 shadow-2xl backdrop-blur-md"
        style={{
          opacity: o,
          transform: `translateY(${(1 - o) * 18}px)`,
          transition: "opacity 120ms linear, transform 120ms linear",
        }}
      >
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          {cards.map((c) => (
            <div key={c.id} className="rounded-2xl bg-white/10 p-3">
              <div className="mb-2 text-xs font-extrabold tracking-wide text-white/90">
                {c.title}
              </div>
              <div className="space-y-2">
                {c.metrics.map((m, idx) => (
                  <div
                    key={`${c.id}-${idx}`}
                    className="rounded-xl bg-white/10 px-3 py-2"
                  >
                    <div className="text-[11px] font-semibold text-white/70">
                      {m.title}
                    </div>
                    <div className="text-sm font-extrabold text-white">
                      {m.value}
                    </div>
                    {m.note ? (
                      <div className="text-[11px] text-white/60">{m.note}</div>
                    ) : null}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-3 text-[11px] text-white/70">
          POC: overlays “cinema” (fade-in por scroll). Siguiente fase: conectar a data real.
        </div>
      </div>
    </div>
  );
}
