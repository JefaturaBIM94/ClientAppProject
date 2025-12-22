import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ChevronLeft,
  ChevronRight,
  CalendarClock,
  AlertTriangle,
  CheckCircle2,
  Target,
} from "lucide-react";

type SlideId = "design" | "procurement" | "constructionA" | "constructionB";

type Slide = {
  id: SlideId;
  title: string;
  subtitle: string;
  storyTitle: string;
  storyBullets: string[];
  kpis: { label: string; value: string; tone?: "ok" | "warn" | "neutral" }[];
  // Imagen de referencia (opcional). Si no existe, el componente muestra un fallback vectorial.
  imgSrc?: string;
};

function cx(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

function formatNow() {
  const d = new Date();
  const pad = (n: number) => `${n}`.padStart(2, "0");
  const yyyy = d.getFullYear();
  const mm = pad(d.getMonth() + 1);
  const dd = pad(d.getDate());
  const hh = pad(d.getHours());
  const mi = pad(d.getMinutes());
  return `${dd}/${mm}/${yyyy} ${hh}:${mi}`;
}

function weekOfYear(date: Date) {
  // ISO-ish week calc (suficiente para dashboard ejecutivo)
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil((((d.getTime() - yearStart.getTime()) / 86400000) + 1) / 7);
  return weekNo;
}

function TopHeader({
  title,
  subtitle,
  onReturn,
}: {
  title: string;
  subtitle: string;
  onReturn: () => void;
}) {
  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-lg font-extrabold text-slate-900">{title}</div>
          <div className="text-sm text-slate-500">{subtitle}</div>
        </div>

        <button
          className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          onClick={onReturn}
        >
          RETURN
        </button>
      </div>
    </div>
  );
}

function SlideNav({
  index,
  total,
  title,
  onPrev,
  onNext,
}: {
  index: number;
  total: number;
  title: string;
  onPrev: () => void;
  onNext: () => void;
}) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
      <div className="flex items-center gap-3">
        <div className="rounded-xl bg-[#0b2a6f] px-3 py-2 text-xs font-extrabold text-white">
          {`SLIDE ${index + 1} / ${total}`}
        </div>
        <div className="text-sm font-extrabold text-slate-800">{title}</div>
      </div>

      <div className="flex items-center gap-2">
        <button
          className="rounded-xl border border-slate-300 bg-white p-2 hover:bg-slate-50 disabled:opacity-40"
          onClick={onPrev}
          disabled={index <= 0}
          title="Previous"
        >
          <ChevronLeft className="h-5 w-5 text-slate-700" />
        </button>

        <button
          className="rounded-xl border border-slate-300 bg-white p-2 hover:bg-slate-50 disabled:opacity-40"
          onClick={onNext}
          disabled={index >= total - 1}
          title="Next"
        >
          <ChevronRight className="h-5 w-5 text-slate-700" />
        </button>
      </div>
    </div>
  );
}

function KpiPill({
  label,
  value,
  tone = "neutral",
}: {
  label: string;
  value: string;
  tone?: "ok" | "warn" | "neutral";
}) {
  const Icon =
    tone === "ok" ? CheckCircle2 : tone === "warn" ? AlertTriangle : Target;

  const toneClass =
    tone === "ok"
      ? "bg-emerald-50 text-emerald-800 border-emerald-200"
      : tone === "warn"
      ? "bg-amber-50 text-amber-800 border-amber-200"
      : "bg-slate-50 text-slate-800 border-slate-200";

  return (
    <div className={cx("rounded-2xl border px-4 py-3", toneClass)}>
      <div className="flex items-center gap-2">
        <Icon className="h-4 w-4" />
        <div className="text-[11px] font-bold tracking-wide opacity-80">
          {label}
        </div>
      </div>
      <div className="mt-1 text-sm font-extrabold">{value}</div>
    </div>
  );
}

/**
 * Componente para mostrar imagen "de referencia" (si existe en /public) con fallback
 * a un render vectorial simple (mock Gantt / milestones).
 */
function ReferenceImageOrFallback({
  imgSrc,
  alt,
  fallback,
}: {
  imgSrc?: string;
  alt: string;
  fallback: React.ReactNode;
}) {
  const [imgOk, setImgOk] = useState(true);

  useEffect(() => {
    // si cambia imgSrc, reintenta
    setImgOk(true);
  }, [imgSrc]);

  if (imgSrc && imgOk) {
    return (
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <img
          src={imgSrc}
          alt={alt}
          className="w-full object-contain"
          onError={() => setImgOk(false)}
        />
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      {fallback}
    </div>
  );
}

/** ---------------- FALLBACKS (vectoriales / mock) ---------------- **/

function FallbackDesignTimeline() {
  return (
    <div>
      <div className="flex items-center gap-2">
        <CalendarClock className="h-5 w-5 text-slate-700" />
        <div className="text-sm font-extrabold text-slate-900">
          DESIGN TIMELINE (Fallback)
        </div>
        <div className="text-xs text-slate-500">
          Coloca la imagen real en /public/resources/timeplan/design_timeline.png
        </div>
      </div>

      <div className="mt-4 rounded-2xl border border-slate-200 bg-slate-50 p-4">
        <div className="grid grid-cols-9 gap-2 text-center text-[11px] font-bold text-slate-600">
          {[
            "Q2-2024",
            "Q3-2024",
            "Q4-2024",
            "Q1-2025",
            "Q2-2025",
            "Q3-2025",
            "Q4-2025",
            "Q1-2026",
            "Q2-2026",
          ].map((q) => (
            <div key={q} className="rounded-xl bg-white py-2">
              {q}
            </div>
          ))}
        </div>

        <div className="mt-4 space-y-3">
          <BarRow label="BUDGETARY DESIGN" spanFrom={0} spanTo={2} tone="navy" />
          <BarRow label="DETAILED DESIGN" spanFrom={2} spanTo={7} tone="navy" />
          <BarRow label="ARCH & STRUCT" spanFrom={3} spanTo={6} tone="mid" />
          <BarRow label="MEP" spanFrom={3} spanTo={7} tone="navy" />
        </div>

        <div className="mt-4 flex items-center justify-between text-xs text-slate-500">
          <div className="flex items-center gap-2">
            <div className="h-3 w-3 rounded bg-[#0b2a6f]" />
            <span>Workstream</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="h-3 w-[2px] bg-red-500" />
            <span>Today</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function BarRow({
  label,
  spanFrom,
  spanTo,
  tone,
}: {
  label: string;
  spanFrom: number;
  spanTo: number;
  tone: "navy" | "mid" | "light";
}) {
  const color =
    tone === "navy"
      ? "bg-[#0b2a6f] text-white"
      : tone === "mid"
      ? "bg-slate-200 text-slate-800"
      : "bg-slate-100 text-slate-700";

  // grid 9 columns
  const left = (spanFrom / 9) * 100;
  const width = ((spanTo - spanFrom + 1) / 9) * 100;

  return (
    <div className="relative h-10 rounded-xl bg-white">
      <div className="absolute left-3 top-1/2 -translate-y-1/2 text-[11px] font-bold text-slate-600">
        {label}
      </div>
      <div
        className={cx(
          "absolute top-1/2 -translate-y-1/2 rounded-xl px-3 py-2 text-[11px] font-extrabold",
          color
        )}
        style={{ left: `${left}%`, width: `${width}%` }}
      >
        {label}
      </div>
      {/* Today line mock */}
      <div className="absolute bottom-0 top-0 left-[74%] w-[2px] bg-red-500/80" />
    </div>
  );
}

function FallbackProcurementTimeline() {
  return (
    <div>
      <div className="flex items-center gap-2">
        <CalendarClock className="h-5 w-5 text-slate-700" />
        <div className="text-sm font-extrabold text-slate-900">
          PROCUREMENT MILESTONES (Fallback)
        </div>
        <div className="text-xs text-slate-500">
          Coloca la imagen real en /public/resources/timeplan/procurement_milestones.png
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-3">
        <ProcItem label="STEEL STRUCTURE / ROOFING" status="purchased" date="25/Nov" />
        <ProcItem label="FACADE PANEL" status="inProgress" date="11/Jan" />
        <ProcItem label="HVAC ROOFTOP UNITS" status="onSite" date="15/Sep" />
        <ProcItem label="TRANSFORMERS" status="arrival" date="15/Dec" />
        <ProcItem label="SUBSTATIONS" status="arrival" date="05/Jan" />
        <ProcItem label="CHILLERS" status="purchased" date="20/Feb" />
      </div>

      <div className="mt-4 rounded-2xl border border-slate-200 bg-slate-50 p-3 text-xs text-slate-600">
        Leyenda (Fallback):{" "}
        <span className="font-bold">On site</span>,{" "}
        <span className="font-bold">Arrival</span>,{" "}
        <span className="font-bold">Purchased</span>,{" "}
        <span className="font-bold">In progress</span>.
      </div>
    </div>
  );
}

function ProcItem({
  label,
  status,
  date,
}: {
  label: string;
  status: "onSite" | "arrival" | "purchased" | "inProgress";
  date: string;
}) {
  const meta =
    status === "onSite"
      ? { chip: "ON SITE", cls: "bg-emerald-50 text-emerald-800 border-emerald-200" }
      : status === "arrival"
      ? { chip: "ARRIVAL", cls: "bg-blue-50 text-blue-800 border-blue-200" }
      : status === "purchased"
      ? { chip: "PURCHASED", cls: "bg-slate-50 text-slate-800 border-slate-200" }
      : { chip: "IN PROGRESS", cls: "bg-amber-50 text-amber-800 border-amber-200" };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="text-xs font-extrabold text-slate-800">{label}</div>
      <div className="mt-2 flex items-center justify-between">
        <div className={cx("rounded-full border px-3 py-1 text-[11px] font-bold", meta.cls)}>
          {meta.chip}
        </div>
        <div className="text-xs font-semibold text-slate-600">{date}</div>
      </div>
    </div>
  );
}

function FallbackConstructionTimeline({
  title,
  hint,
}: {
  title: string;
  hint: string;
}) {
  const rows = [
    { b: "BODY IN WHITE", events: ["12/Dec", "23/Jan", "31/May", "01/Jul"] },
    { b: "PAINT SHOP", events: ["05/Dec", "06/Feb", "31/May", "01/Jul"] },
    { b: "CHASSIS", events: ["15/Dec", "06/Mar", "31/May", "01/Jul"] },
    { b: "CAB", events: ["02/Jan", "09/Apr", "31/May", "01/Jul"] },
    { b: "OFFICES", events: ["28/Feb", "31/Mar", "31/May", "01/Jul"] },
  ];

  return (
    <div>
      <div className="flex items-center gap-2">
        <CalendarClock className="h-5 w-5 text-slate-700" />
        <div className="text-sm font-extrabold text-slate-900">{title} (Fallback)</div>
        <div className="text-xs text-slate-500">{hint}</div>
      </div>

      <div className="mt-4 rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 px-4 py-3 text-xs font-bold text-slate-600">
          2025 → 2026 (milestones)
        </div>

        <div className="divide-y divide-slate-200">
          {rows.map((r) => (
            <div key={r.b} className="grid grid-cols-12 gap-2 px-4 py-3">
              <div className="col-span-3">
                <div className="rounded-full bg-lime-500/80 px-3 py-2 text-xs font-extrabold text-white">
                  {r.b}
                </div>
              </div>
              <div className="col-span-9 flex flex-wrap items-center gap-3">
                {r.events.map((e, i) => (
                  <div
                    key={`${r.b}-${e}-${i}`}
                    className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700"
                  >
                    {e}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="border-t border-slate-200 px-4 py-3 text-xs text-slate-600">
          Tip: reemplaza por la imagen real en{" "}
          <span className="font-bold">
            /public/resources/timeplan/{`construction_milestones_1.png | construction_milestones_2.png`}
          </span>
          .
        </div>
      </div>
    </div>
  );
}

/** ---------------- PAGE ---------------- **/

export default function TimeplanMilestones() {
  const nav = useNavigate();

  const nowText = useMemo(() => formatNow(), []);
  const week = useMemo(() => weekOfYear(new Date()), []);

  const slides: Slide[] = useMemo(
    () => [
      {
        id: "design",
        title: "DESIGN TIMELINE",
        subtitle: "Budgetary design → Detailed design → Disciplines (executive view).",
        storyTitle: "Narrativa",
        storyBullets: [
          "Validar secuencia de diseño y puntos críticos por disciplina.",
          "Comparar Real vs Planned y ubicar la semana actual.",
          "Detectar riesgos que se traducen en procurement y construcción.",
        ],
        kpis: [
          { label: "OVERALL (R vs P)", value: "98.51% R vs 100% P", tone: "warn" },
          { label: "ARCH (R vs P)", value: "99.29% R vs 100% P", tone: "neutral" },
          { label: "MEP (R vs P)", value: "97.93% R vs 100% P", tone: "warn" },
          { label: "TODAY", value: `W${week} • ${nowText}`, tone: "neutral" },
        ],
        // ✅ Coloca tu imagen aquí:
        imgSrc: "/resources/timeplan/design_timeline.png",
      },
      {
        id: "procurement",
        title: "PROCUREMENT MILESTONES",
        subtitle: "Procurement releases, arrivals, and on-site readiness.",
        storyTitle: "Narrativa",
        storyBullets: [
          "Priorizar paquetes que bloquean construcción (estructura, fachadas, MEP).",
          "Separar 'Purchased' vs 'Arrival' vs 'On site' para lectura rápida.",
          "Identificar ventanas de riesgo de lead-time (Q3/Q4).",
        ],
        kpis: [
          { label: "ON SITE", value: "3 packages", tone: "ok" },
          { label: "ARRIVAL TO SITE", value: "5 packages", tone: "neutral" },
          { label: "IN PROGRESS", value: "4 packages", tone: "warn" },
          { label: "TODAY", value: `W${week} • ${nowText}`, tone: "neutral" },
        ],
        imgSrc: "/resources/timeplan/procurement_milestones.png",
      },
      {
        id: "constructionA",
        title: "CONSTRUCTION MILESTONES (PHASE 1)",
        subtitle: "Building-level milestone view: Original vs Revised.",
        storyTitle: "Narrativa",
        storyBullets: [
          "Comparación de fechas comprometidas vs revisadas por edificio.",
          "Señalar eventos 'Substantial completion' y 'Final completion'.",
          "Asegurar consistencia con procurement y liberaciones de diseño.",
        ],
        kpis: [
          { label: "MILESTONES ON TRACK", value: "4 / 6", tone: "ok" },
          { label: "AT RISK", value: "2 / 6", tone: "warn" },
          { label: "CRITICAL PATH", value: "Steel / MEP", tone: "warn" },
          { label: "TODAY", value: `W${week} • ${nowText}`, tone: "neutral" },
        ],
        imgSrc: "/resources/timeplan/construction_milestones_1.png",
      },
      {
        id: "constructionB",
        title: "CONSTRUCTION MILESTONES (PHASE 2)",
        subtitle: "Continuation view with 'Today' line and upcoming gates.",
        storyTitle: "Narrativa",
        storyBullets: [
          "Alinear entregables próximos (30–60 días) con front de obra.",
          "Monitorear secuencias de cierre: roofing, trims, slabs, commissioning.",
          "Marcar 'Today' y validar fechas objetivo (DIC/JAN).",
        ],
        kpis: [
          { label: "NEXT 30 DAYS", value: "3 gates", tone: "warn" },
          { label: "NEXT 60 DAYS", value: "6 gates", tone: "neutral" },
          { label: "FORECAST", value: "Stable (POC)", tone: "neutral" },
          { label: "TODAY", value: `W${week} • ${nowText}`, tone: "neutral" },
        ],
        imgSrc: "/resources/timeplan/construction_milestones_2.png",
      },
    ],
    [nowText, week]
  );

  const [active, setActive] = useState(0);

  const total = slides.length;
  const slide = slides[active];

  function next() {
    setActive((s) => Math.min(s + 1, total - 1));
  }
  function prev() {
    setActive((s) => Math.max(s - 1, 0));
  }

  // Keyboard navigation (←/→)
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "ArrowLeft") prev();
      if (e.key === "ArrowRight") next();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="min-h-screen bg-white">
      <div className="mx-auto max-w-[1400px] px-6 py-6">
        <div className="grid grid-cols-1 gap-6">
          <TopHeader
            title="TIMEPLAN – MILESTONES"
            subtitle={`VOLVO-MX-2024 • Week ${week} • ${nowText}`}
            onReturn={() => nav("/")}
          />

          <SlideNav
            index={active}
            total={total}
            title={slide.title}
            onPrev={prev}
            onNext={next}
          />

          {/* CONTENT GRID */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* LEFT: story + kpis */}
            <aside className="lg:col-span-4">
              <div className="flex flex-col gap-4">
                {/* Brand card */}
                <div className="rounded-3xl bg-[#0b2a6f] p-4 shadow">
                  <img
                    src="/resources/grupogp_logo.jpg"
                    alt="Grupo GP"
                    className="h-12 w-auto"
                  />
                  <div className="mt-3 text-xs font-semibold text-white/80">
                    Executive Timeline Console
                  </div>
                </div>

                {/* Narrative */}
                <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
                  <div className="text-xs font-extrabold tracking-wide text-slate-600">
                    {slide.storyTitle}
                  </div>

                  <div className="mt-3 space-y-2 text-sm text-slate-700">
                    {slide.storyBullets.map((b, i) => (
                      <div key={i} className="flex gap-2">
                        <div className="mt-[7px] h-2 w-2 rounded-full bg-[#0b2a6f]" />
                        <div>{b}</div>
                      </div>
                    ))}
                  </div>

                  <div className="mt-4 rounded-2xl bg-slate-50 p-3 text-xs text-slate-600">
                    Tip: usa <span className="font-bold">←</span> y{" "}
                    <span className="font-bold">→</span> para navegar.
                  </div>
                </div>

                {/* KPI grid */}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-1">
                  {slide.kpis.map((k) => (
                    <KpiPill
                      key={k.label}
                      label={k.label}
                      value={k.value}
                      tone={k.tone ?? "neutral"}
                    />
                  ))}
                </div>

                {/* Dots */}
                <div className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm">
                  <div className="text-xs font-extrabold tracking-wide text-slate-600">
                    SLIDES
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {slides.map((s, idx) => (
                      <button
                        key={s.id}
                        onClick={() => setActive(idx)}
                        className={cx(
                          "rounded-full border px-3 py-2 text-xs font-extrabold transition",
                          idx === active
                            ? "border-[#0b2a6f] bg-[#0b2a6f] text-white"
                            : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                        )}
                        title={s.title}
                      >
                        {idx + 1}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </aside>

            {/* RIGHT: main timeline image / fallback */}
            <main className="lg:col-span-8">
              <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="text-base font-extrabold text-slate-900">
                      {slide.title}
                    </div>
                    <div className="text-sm text-slate-500">{slide.subtitle}</div>
                  </div>

                  {/* quick badge */}
                  <div className="rounded-xl bg-slate-50 px-3 py-2 text-xs font-bold text-slate-700">
                    VOLVO-MX-2024
                  </div>
                </div>

                <div className="mt-4">
                  {slide.id === "design" && (
                    <ReferenceImageOrFallback
                      imgSrc={slide.imgSrc}
                      alt="Design Timeline"
                      fallback={<FallbackDesignTimeline />}
                    />
                  )}

                  {slide.id === "procurement" && (
                    <ReferenceImageOrFallback
                      imgSrc={slide.imgSrc}
                      alt="Procurement Milestones"
                      fallback={<FallbackProcurementTimeline />}
                    />
                  )}

                  {slide.id === "constructionA" && (
                    <ReferenceImageOrFallback
                      imgSrc={slide.imgSrc}
                      alt="Construction Milestones (Phase 1)"
                      fallback={
                        <FallbackConstructionTimeline
                          title="CONSTRUCTION MILESTONES – PHASE 1"
                          hint="(Coloca tu imagen en /public/resources/timeplan/construction_milestones_1.png)"
                        />
                      }
                    />
                  )}

                  {slide.id === "constructionB" && (
                    <ReferenceImageOrFallback
                      imgSrc={slide.imgSrc}
                      alt="Construction Milestones (Phase 2)"
                      fallback={
                        <FallbackConstructionTimeline
                          title="CONSTRUCTION MILESTONES – PHASE 2"
                          hint="(Coloca tu imagen en /public/resources/timeplan/construction_milestones_2.png)"
                        />
                      }
                    />
                  )}
                </div>

                {/* Footer callouts */}
                <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
                  <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                    <div className="flex items-center gap-2 text-xs font-extrabold text-slate-700">
                      <AlertTriangle className="h-4 w-4" />
                      CRITICAL ITEMS (POC)
                    </div>
                    <div className="mt-2 text-sm text-slate-700">
                      <div>• Secondary steel structure</div>
                      <div>• Rack definition</div>
                      <div>• Lead-time alignment (MEP packages)</div>
                    </div>
                  </div>

                  <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                    <div className="flex items-center gap-2 text-xs font-extrabold text-slate-700">
                      <Target className="h-4 w-4" />
                      EXECUTIVE TAKEAWAY (POC)
                    </div>
                    <div className="mt-2 text-sm text-slate-700">
                      Mantener estabilidad del cronograma requiere cerrar diseño
                      MEP y asegurar arrivals antes de Q4.
                    </div>
                  </div>
                </div>
              </div>
            </main>
          </div>

          {/* Bottom note */}
          <div className="text-xs text-slate-400">
            POC: esta vista soporta imágenes reales (slides) desde{" "}
            <span className="font-semibold">
              /public/resources/timeplan/
            </span>{" "}
            o fallback gráfico automático.
          </div>
        </div>
      </div>
    </div>
  );
}
