import { useMemo, useRef, useState } from "react";
import ScrollVideoPair from "./components/ScrollVideoPair";
import { BUILDINGS, type Building, type VideoPair } from "./data/building";

type FlatSeg = {
  buildingIndex: number;
  building: Building;
  pairIndex: number;
  pair: VideoPair;
  globalIndex: number;
};

export default function VideoBasedHome() {
  const [activeTab, setActiveTab] = useState<
    "PROJECT" | "BUDGET" | "FIN" | "LOG" | "TIME" | "SAFETY"
  >("PROJECT");

  const segments: FlatSeg[] = useMemo(() => {
    const out: FlatSeg[] = [];
    let g = 0;
    BUILDINGS.forEach((b, bi) => {
      b.sequences.forEach((pair, pi) => {
        out.push({ buildingIndex: bi, building: b, pairIndex: pi, pair, globalIndex: g++ });
      });
    });
    return out;
  }, []);

  const buildingStartIndex = useMemo(() => {
    // index global del primer segmento de cada building
    const map = new Map<number, number>();
    for (const s of segments) {
      if (!map.has(s.buildingIndex)) map.set(s.buildingIndex, s.globalIndex);
    }
    return map;
  }, [segments]);

  const containerRef = useRef<HTMLDivElement | null>(null);

  function scrollToSegment(globalIndex: number) {
    const el = document.querySelector(`[data-seg="${globalIndex}"]`);
    if (!el) return;
    el.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function scrollToNextBuilding(currentBuildingIndex: number) {
    const next = currentBuildingIndex + 1;
    if (next >= BUILDINGS.length) {
      // loop: vuelve al primero
      const firstIdx = buildingStartIndex.get(0);
      if (typeof firstIdx === "number") scrollToSegment(firstIdx);
      return;
    }
    const idx = buildingStartIndex.get(next);
    if (typeof idx === "number") scrollToSegment(idx);
  }

  return (
    <div ref={containerRef} className="min-h-screen bg-black">
      {/* Sidebar */}
      <aside className="fixed left-0 top-0 z-[60] h-screen w-[240px] bg-black/55 p-4 backdrop-blur-md">
        <div className="mb-4 flex items-center justify-start">
          <img
            src="/resources/grupogp_logo.jpg"
            alt="Grupo GP"
            className="h-11 w-auto rounded-lg bg-black/30 p-2"
          />
        </div>

        <div className="space-y-2">
          {[
            ["PROJECT", "PROJECT PROGRESS"],
            ["BUDGET", "BUDGET"],
            ["FIN", "FINANCIALS"],
            ["LOG", "SITE LOGISTICS"],
            ["TIME", "TIMEPLAN / MILESTONES"],
            ["SAFETY", "SAFETY"],
          ].map(([k, label]) => {
            const key = k as typeof activeTab;
            const active = activeTab === key;
            return (
              <button
                key={k}
                onClick={() => setActiveTab(key)}
                className={[
                  "w-full rounded-2xl px-4 py-3 text-left text-sm font-extrabold transition",
                  active ? "bg-[#0b2a6f] text-white" : "bg-white/10 text-white/80 hover:bg-white/15",
                ].join(" ")}
              >
                {label}
              </button>
            );
          })}
        </div>

        <div className="mt-6 rounded-2xl bg-white/10 p-3 text-[11px] text-white/75">
          <div className="font-extrabold text-white">Modo: VIDEOBASED (POC)</div>
          <div className="mt-2">
            Scroll controla videos. NEXT BUILDING salta al siguiente edificio.
          </div>
        </div>
      </aside>

      {/* Content (deja espacio para sidebar) */}
      <div className="pl-[240px]">
        {segments.map((s) => {
          // Regla: exterior real vs exterior bim, interior real vs interior bim, luego cambia edificio
          const isLastPairOfBuilding = s.pairIndex === s.building.sequences.length - 1;

          return (
            <ScrollVideoPair
              key={`${s.building.id}-${s.pair.id}`}
              pair={s.pair}
              segmentIndex={s.globalIndex}
              screens={3.0}
              showNextBuilding={isLastPairOfBuilding}
              onNextBuilding={() => scrollToNextBuilding(s.buildingIndex)}
            />
          );
        })}
      </div>
    </div>
  );
}
