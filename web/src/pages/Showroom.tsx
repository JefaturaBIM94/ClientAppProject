import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ChevronLeft, ChevronRight, Home as HomeIcon } from "lucide-react";

// ✅ Vite/ESM: pannellum NO tiene default export.
// Import side-effect (carga global window.pannellum)
import "pannellum/build/pannellum.css";
import "pannellum/build/pannellum.js";

type ShowroomId = "biw" | "paint" | "chassis" | "offices" | "parking";

function clamp(n: number, a: number, b: number) {
  return Math.max(a, Math.min(b, n));
}

function formatNow() {
  const d = new Date();
  const pad = (x: number) => String(x).padStart(2, "0");
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()} ${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
}

/** Mini chart: barras horizontales */
function BarChart({ items }: { items: { label: string; value: number }[] }) {
  const max = Math.max(...items.map((i) => i.value), 1);
  return (
    <div className="grid gap-3">
      {items.map((i) => (
        <div key={i.label} className="grid gap-1">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
            <span>{i.label}</span>
            <span>{i.value}%</span>
          </div>
          <div className="h-2 w-full rounded-full bg-slate-100">
            <div
              className="h-2 rounded-full bg-[#0b2a6f]"
              style={{ width: `${(i.value / max) * 100}%` }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

/** Mini chart: dona */
function DonutChart({ data }: { data: { label: string; value: number }[] }) {
  const total = data.reduce((s, d) => s + d.value, 0) || 1;
  const r = 44;
  const c = 2 * Math.PI * r;

  let acc = 0;
  const segments = data.map((d) => {
    const start = acc / total;
    const len = (d.value / total) * c;
    acc += d.value;
    return { ...d, start, len };
  });

  return (
    <div className="flex items-center gap-4">
      <svg width="120" height="120" viewBox="0 0 120 120">
        <g transform="translate(60,60) rotate(-90)">
          <circle
            r={r}
            cx="0"
            cy="0"
            fill="none"
            stroke="#e5e7eb"
            strokeWidth="14"
          />
          {segments.map((s, idx) => (
            <circle
              key={s.label}
              r={r}
              cx="0"
              cy="0"
              fill="none"
              stroke={idx % 2 === 0 ? "#0b2a6f" : "#60a5fa"}
              strokeWidth="14"
              strokeDasharray={`${s.len} ${c - s.len}`}
              strokeDashoffset={-s.start * c}
              strokeLinecap="round"
            />
          ))}
        </g>
        <text
          x="60"
          y="64"
          textAnchor="middle"
          className="fill-slate-800"
          style={{ fontSize: 14, fontWeight: 800 }}
        >
          {Math.round(((segments[0]?.value ?? 0) / total) * 100)}%
        </text>
      </svg>

      <div className="grid gap-1">
        {data.map((d, idx) => (
          <div key={d.label} className="flex items-center gap-2 text-xs text-slate-700">
            <span
              className="inline-block h-2 w-2 rounded-full"
              style={{ background: idx % 2 === 0 ? "#0b2a6f" : "#60a5fa" }}
            />
            <span className="font-semibold">{d.label}</span>
            <span className="text-slate-500">{d.value}%</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/** Mini chart: Curva S planned vs real (SVG) */
function SCurveChart({
  planned,
  real,
}: {
  planned: { week: number; value: number }[];
  real: { week: number; value: number }[];
}) {
  const W = 820;
  const H = 220;
  const padL = 42;
  const padR = 18;
  const padT = 14;
  const padB = 34;

  const xMin = 1;
  const xMax = 52;
  const yMin = 0;
  const yMax = 100;

  const mapX = (w: number) =>
    padL + ((w - xMin) / (xMax - xMin)) * (W - padL - padR);
  const mapY = (v: number) =>
    padT + (1 - (v - yMin) / (yMax - yMin)) * (H - padT - padB);

  const toPath = (arr: { week: number; value: number }[]) =>
    arr
      .map(
        (p, i) =>
          `${i === 0 ? "M" : "L"} ${mapX(p.week).toFixed(2)} ${mapY(p.value).toFixed(2)}`
      )
      .join(" ");

  const pathPlanned = toPath(planned);
  const pathReal = toPath(real);

  const ticksX = [1, 13, 26, 39, 52];
  const ticksY = [0, 25, 50, 75, 100];

  return (
    <div className="w-full overflow-hidden rounded-2xl border border-slate-200 bg-white">
      <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
        <div className="text-xs font-extrabold tracking-wide text-slate-700">
          CURVA S: AVANCE PROGRAMADO VS AVANCE REAL (2025)
        </div>
        <div className="flex items-center gap-4 text-[11px] text-slate-600">
          <span className="flex items-center gap-2">
            <span className="inline-block h-2 w-6 rounded-full bg-[#0b2a6f]" /> Planned
          </span>
          <span className="flex items-center gap-2">
            <span className="inline-block h-2 w-6 rounded-full bg-[#60a5fa]" /> Real
          </span>
        </div>
      </div>

      <div className="p-4">
        <svg viewBox={`0 0 ${W} ${H}`} className="h-[240px] w-full" preserveAspectRatio="none">
          {/* grid */}
          {ticksY.map((t) => (
            <line
              key={`gy-${t}`}
              x1={padL}
              x2={W - padR}
              y1={mapY(t)}
              y2={mapY(t)}
              stroke="#e5e7eb"
            />
          ))}
          {ticksX.map((t) => (
            <line
              key={`gx-${t}`}
              y1={padT}
              y2={H - padB}
              x1={mapX(t)}
              x2={mapX(t)}
              stroke="#f1f5f9"
            />
          ))}

          {/* axes */}
          <line x1={padL} y1={padT} x2={padL} y2={H - padB} stroke="#cbd5e1" />
          <line x1={padL} y1={H - padB} x2={W - padR} y2={H - padB} stroke="#cbd5e1" />

          {/* labels Y */}
          {ticksY.map((t) => (
            <text
              key={`ty-${t}`}
              x={padL - 10}
              y={mapY(t) + 4}
              textAnchor="end"
              fontSize="11"
              fill="#64748b"
            >
              {t}%
            </text>
          ))}

          {/* labels X */}
          {ticksX.map((t) => (
            <text
              key={`tx-${t}`}
              x={mapX(t)}
              y={H - 10}
              textAnchor="middle"
              fontSize="11"
              fill="#64748b"
            >
              W{t}
            </text>
          ))}

          {/* lines */}
          <path d={pathPlanned} fill="none" stroke="#0b2a6f" strokeWidth="3" />
          <path d={pathReal} fill="none" stroke="#60a5fa" strokeWidth="3" />

          {/* last points */}
          {planned.length > 0 && (
            <circle
              cx={mapX(planned[planned.length - 1].week)}
              cy={mapY(planned[planned.length - 1].value)}
              r="4.5"
              fill="#0b2a6f"
            />
          )}
          {real.length > 0 && (
            <circle
              cx={mapX(real[real.length - 1].week)}
              cy={mapY(real[real.length - 1].value)}
              r="4.5"
              fill="#60a5fa"
            />
          )}
        </svg>

        <div className="mt-2 text-[11px] text-slate-500">
          Datos demo: valores random con forma “S” (monótonos) para simular avance semanal 2025.
        </div>
      </div>
    </div>
  );
}

/** ✅ Pannellum wrapper (window.pannellum) */
function Pano360({ src }: { src: string }) {
  const hostRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    // Limpia instancia previa
    host.innerHTML = "";

    const p = (window as any).pannellum;
    if (!p?.viewer) {
      console.error("pannellum global not found. Verify imports and install.");
      return;
    }

    let viewer: any = null;

    try {
      viewer = p.viewer(host, {
        type: "equirectangular",
        panorama: src,
        autoLoad: true,
        showControls: true,
        hfov: 95,
        minHfov: 50,
        maxHfov: 120,
      });
    } catch (e) {
      console.error("Error initializing pannellum viewer:", e);
      return;
    }

    const onResize = () => {
      // A veces pannellum necesita 1 frame para resize correcto
      requestAnimationFrame(() => viewer?.resize?.());
    };

    window.addEventListener("resize", onResize);

    // Primer resize
    onResize();

    return () => {
      window.removeEventListener("resize", onResize);
      try {
        viewer?.destroy?.();
      } catch {
        // no-op
      }
      viewer = null;
    };
  }, [src]);

  return <div ref={hostRef} className="h-full w-full" />;
}

export default function Showroom() {
  const nav = useNavigate();
  const params = useParams();
  const id = (params.id ?? "biw") as ShowroomId;

  const title = useMemo(() => {
    const map: Record<ShowroomId, string> = {
      biw: "BIW",
      paint: "PAINT SHOP",
      chassis: "CHASSIS",
      offices: "OFFICES",
      parking: "PARKING",
    };
    return map[id] ?? "SHOWROOM";
  }, [id]);

  // ✅ Assets JPG en /public/resources/buildings/demo
  const panoList = useMemo(
    () => [
      { key: "Image_360_1", label: "Image_360_1", url: "/resources/buildings/demo/Image_360_1.jpg" },
      { key: "Image_360_2", label: "Image_360_2", url: "/resources/buildings/demo/Image_360_2.jpg" },
      { key: "Image_360_3", label: "Image_360_3", url: "/resources/buildings/demo/Image_360_3.jpg" },
      { key: "Image_360_4", label: "Image_360_4", url: "/resources/buildings/demo/Image_360_4.jpg" },
    ],
    []
  );

  // ✅ visor izquierdo: navegable con dropdown + flechas
  const [leftIdx, setLeftIdx] = useState(0);
  const leftSrc =
    panoList[clamp(leftIdx, 0, panoList.length - 1)]?.url ?? panoList[0].url;

  // ✅ visor derecho (planned) fijo por ahora
  const rightSrc = useMemo(() => "/resources/buildings/demo/Image_360_2.jpg", []);

  // ✅ minimap demo (sin tags por ahora) + minimap old con tags
  const minimapDemo = useMemo(() => "/resources/buildings/demo/2d_minimap.jpg", []);
  const minimapOld = useMemo(() => "/resources/buildings/MINIMAP_PLACEHOLDER.jpg", []);

  // header stats
  const realProgress = 88;
  const plannedProgress = 91;
  const nowLabel = useMemo(() => formatNow(), []);

  // random data charts
  const [bars] = useState(() => [
    { label: "Arquitectura", value: 78 },
    { label: "Estructura", value: 49 },
    { label: "MEP", value: 47 },
  ]);

  const [donut] = useState(() => [
    { label: "Completado", value: 30 },
    { label: "En proceso", value: 15 },
    { label: "Pendiente", value: 55 },
  ]);

  // S-curve data
  const sCurve = useMemo(() => {
    const logistic = (t: number, k = 0.18, x0 = 26) => 100 / (1 + Math.exp(-k * (t - x0)));

    const planned: { week: number; value: number }[] = [];
    const real: { week: number; value: number }[] = [];

    let prevP = 0;
    let prevR = 0;

    for (let w = 1; w <= 52; w++) {
      const baseP = logistic(w, 0.18, 26);

      let p = clamp(baseP + Math.sin(w * 0.22) * 1.5, 0, 100);
      p = Math.max(prevP, p);
      prevP = p;

      const noise = Math.sin(w * 0.35 + 1.7) * 2.2 + Math.cos(w * 0.18) * 1.2;
      let r = clamp(p - 3 + noise, 0, 100);
      r = Math.max(prevR, r);
      prevR = r;

      planned.push({ week: w, value: Math.round(p) });
      real.push({ week: w, value: Math.round(r) });
    }

    return { planned, real };
  }, []);

  const goPrev = () => setLeftIdx((i) => (i - 1 + panoList.length) % panoList.length);
  const goNext = () => setLeftIdx((i) => (i + 1) % panoList.length);

  return (
    <div className="min-h-screen bg-white">
      <div className="mx-auto max-w-[1400px] px-6 py-6">
        {/* Header */}
        <div className="mb-6 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-4">
              <div className="text-xl font-extrabold text-slate-900">
                SHOWROOM: {title}
              </div>

              <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2 text-sm font-semibold text-slate-700">
                REAL PROGRESS:{" "}
                <span className="font-extrabold text-slate-900">{realProgress}%</span>{" "}
                &nbsp; PLANNED:{" "}
                <span className="font-extrabold text-slate-900">{plannedProgress}%</span>
                &nbsp; DATE:{" "}
                <span className="font-extrabold text-slate-900">{nowLabel}</span>
              </div>
            </div>

            <div className="flex items-center gap-3">
              {/* ✅ HOME button */}
              <button
                className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                onClick={() => nav("/")}
                type="button"
                title="Home"
              >
                <HomeIcon className="h-4 w-4" />
                HOME
              </button>

              {/* RETURN to ProjectProgress */}
              <button
                className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                onClick={() => nav("/project-progress")}
                type="button"
              >
                RETURN
              </button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-12 gap-6">
          {/* LEFT SIDEBAR */}
          <aside className="col-span-12 lg:col-span-3">
            <div className="flex flex-col gap-4">
              {/* Logo */}
              <div className="rounded-2xl bg-[#0b2a6f] p-4 shadow">
                <img
                  src="/resources/grupogp_logo.jpg"
                  alt="Grupo GP"
                  className="h-12 w-auto"
                />
              </div>

              {/* MINIMAP (NEW) with hover zoom (+30%), sin tags */}
              <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                <div className="flex items-center justify-between gap-3">
                  <div className="text-xs font-bold tracking-wide text-slate-600">MINIMAP</div>
                  <div className="text-[11px] text-slate-500">Hover para zoom (+30%).</div>
                </div>

                <div className="relative mt-3 group">
                  <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
                    <img
                      src={minimapDemo}
                      alt="Minimap demo"
                      className="h-72 w-full object-cover"
                    />
                  </div>

                  <div
                    className="
                      pointer-events-none absolute left-0 top-0 z-40 hidden
                      group-hover:block
                      lg:left-[calc(100%+12px)]
                    "
                  >
                    <div className="absolute -inset-3 rounded-2xl bg-white/80 blur-sm" />
                    <div className="pointer-events-auto relative w-[520px] max-w-[70vw] rounded-2xl border border-slate-200 bg-white p-3 shadow-2xl">
                      <div className="mb-2 flex items-center justify-between">
                        <div className="text-xs font-extrabold text-slate-800">MINIMAP (ZOOM)</div>
                        <div className="text-[11px] text-slate-500">POC</div>
                      </div>

                      <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
                        <img
                          src={minimapDemo}
                          alt="Minimap zoom"
                          className="h-[360px] w-full object-cover"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* MINIMAP (WITH TAGS) */}
              <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                <div className="flex items-center justify-between gap-3">
                  <div className="text-xs font-bold tracking-wide text-slate-600">
                    MINIMAP (WITH TAGS)
                  </div>
                  <div className="text-[11px] text-slate-500">Hover para zoom (+30%).</div>
                </div>

                <div className="relative mt-3 group">
                  <div className="overflow-hidden rounded-xl bg-slate-100 border border-slate-200">
                    <img src={minimapOld} alt="Minimap old" className="h-56 w-full object-cover" />
                  </div>

                  <button
                    className="absolute left-[12%] top-[28%] rounded-full bg-amber-50 px-3 py-2 text-[11px] font-extrabold text-slate-900 shadow hover:bg-amber-100"
                    onClick={() => nav("/showroom/biw")}
                    title="Showroom: BIW"
                    type="button"
                  >
                    SHOWROOM
                  </button>

                  <button
                    className="absolute left-[55%] top-[28%] rounded-full bg-amber-50 px-3 py-2 text-[11px] font-extrabold text-slate-900 shadow hover:bg-amber-100"
                    onClick={() => nav("/showroom/paint")}
                    title="Showroom: Paint"
                    type="button"
                  >
                    SHOWROOM
                  </button>

                  <button
                    className="absolute left-[8%] top-[60%] rounded-full bg-amber-50 px-3 py-2 text-[11px] font-extrabold text-slate-900 shadow hover:bg-amber-100"
                    onClick={() => nav("/showroom/chassis")}
                    title="Showroom: Chassis"
                    type="button"
                  >
                    SHOWROOM
                  </button>

                  <button
                    className="absolute left-[36%] top-[73%] rounded-full bg-amber-50 px-3 py-2 text-[11px] font-extrabold text-slate-900 shadow hover:bg-amber-100"
                    onClick={() => nav("/showroom/offices")}
                    title="Showroom: Offices"
                    type="button"
                  >
                    SHOWROOM
                  </button>

                  <button
                    className="absolute left-[60%] top-[80%] rounded-full bg-amber-50 px-3 py-2 text-[11px] font-extrabold text-slate-900 shadow hover:bg-amber-100"
                    onClick={() => nav("/showroom/parking")}
                    title="Showroom: Parking"
                    type="button"
                  >
                    SHOWROOM
                  </button>

                  {/* Panel flotante */}
                  <div
                    className="
                      pointer-events-none absolute left-0 top-0 z-40 hidden
                      group-hover:block
                      lg:left-[calc(100%+12px)]
                    "
                  >
                    <div className="absolute -inset-3 rounded-2xl bg-white/80 blur-sm" />
                    <div className="pointer-events-auto relative w-[520px] max-w-[70vw] rounded-2xl border border-slate-200 bg-white shadow-2xl p-3">
                      <div className="mb-2 flex items-center justify-between">
                        <div className="text-xs font-extrabold text-slate-800">MINIMAP (ZOOM)</div>
                        <div className="text-[11px] text-slate-500">Click en tags</div>
                      </div>

                      <div className="relative overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
                        <img
                          src={minimapOld}
                          alt="Minimap old zoom"
                          className="h-[360px] w-full object-cover"
                        />

                        <button
                          className="absolute left-[12%] top-[28%] rounded-full bg-amber-50 px-4 py-2 text-xs font-extrabold text-slate-900 shadow hover:bg-amber-100"
                          onClick={() => nav("/showroom/biw")}
                          type="button"
                        >
                          SHOWROOM
                        </button>
                        <button
                          className="absolute left-[55%] top-[28%] rounded-full bg-amber-50 px-4 py-2 text-xs font-extrabold text-slate-900 shadow hover:bg-amber-100"
                          onClick={() => nav("/showroom/paint")}
                          type="button"
                        >
                          SHOWROOM
                        </button>
                        <button
                          className="absolute left-[8%] top-[60%] rounded-full bg-amber-50 px-4 py-2 text-xs font-extrabold text-slate-900 shadow hover:bg-amber-100"
                          onClick={() => nav("/showroom/chassis")}
                          type="button"
                        >
                          SHOWROOM
                        </button>
                        <button
                          className="absolute left-[36%] top-[73%] rounded-full bg-amber-50 px-4 py-2 text-xs font-extrabold text-slate-900 shadow hover:bg-amber-100"
                          onClick={() => nav("/showroom/offices")}
                          type="button"
                        >
                          SHOWROOM
                        </button>
                        <button
                          className="absolute left-[60%] top-[80%] rounded-full bg-amber-50 px-4 py-2 text-xs font-extrabold text-slate-900 shadow hover:bg-amber-100"
                          onClick={() => nav("/showroom/parking")}
                          type="button"
                        >
                          SHOWROOM
                        </button>
                      </div>

                      <div className="mt-2 text-[11px] text-slate-500">POC: tags hardcodeados.</div>
                    </div>
                  </div>
                </div>

                <div className="mt-2 text-[11px] text-slate-500">Mapa estático + tags interactivos (POC).</div>
              </div>
            </div>
          </aside>

          {/* MAIN */}
          <main className="col-span-12 lg:col-span-9">
            <div className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm">
              {/* TITLES */}
              <div className="mb-2 grid grid-cols-1 gap-4 lg:grid-cols-2">
                <div className="text-center text-xl font-normal tracking-wide text-slate-900">
                  REAL STAGE
                </div>
                <div className="text-center text-xl font-normal tracking-wide text-slate-900">
                  BIM PROJECT MODEL (PLANNED)
                </div>
              </div>

              {/* 360 split */}
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                {/* LEFT (REAL) */}
                <div className="relative h-[56vh] overflow-hidden rounded-2xl border border-slate-200 bg-slate-50">
                  <Pano360 src={leftSrc} />

                  {/* TOP-RIGHT: dropdown */}
                  <div className="absolute right-3 top-3 z-20">
                    <div className="rounded-xl bg-white/95 shadow-lg ring-1 ring-slate-200 backdrop-blur px-3 py-2">
                      <div className="text-[11px] font-extrabold tracking-wide text-slate-700">
                        HISTORY (360)
                      </div>
                      <select
                        className="mt-1 w-[210px] rounded-lg border border-slate-300 bg-white px-2 py-1 text-xs font-semibold text-slate-800"
                        value={leftIdx}
                        onChange={(e) => setLeftIdx(parseInt(e.target.value, 10))}
                      >
                        {panoList.map((p, idx) => (
                          <option key={p.key} value={idx}>
                            {p.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* arrows */}
                  <div className="absolute bottom-3 right-3 z-20 flex items-center gap-2">
                    <button
                      onClick={goPrev}
                      className="group rounded-full bg-white/95 p-2 shadow-lg ring-1 ring-slate-200 backdrop-blur hover:bg-white"
                      title="Previous"
                      type="button"
                    >
                      <ChevronLeft className="h-5 w-5 text-slate-800 transition group-hover:scale-110 animate-bounce" />
                    </button>
                    <button
                      onClick={goNext}
                      className="group rounded-full bg-white/95 p-2 shadow-lg ring-1 ring-slate-200 backdrop-blur hover:bg-white"
                      title="Next"
                      type="button"
                    >
                      <ChevronRight className="h-5 w-5 text-slate-800 transition group-hover:scale-110 animate-bounce" />
                    </button>
                  </div>
                </div>

                {/* RIGHT (PLANNED) */}
                <div className="relative h-[56vh] overflow-hidden rounded-2xl border border-slate-200 bg-slate-50">
                  <Pano360 src={rightSrc} />
                </div>
              </div>

              {/* Charts row */}
              <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-3">
                <div className="rounded-2xl border border-slate-200 bg-white p-4">
                  <div className="mb-2 text-xs font-extrabold tracking-wide text-slate-700">
                    AVANCE POR DISCIPLINA
                  </div>
                  <BarChart items={bars} />
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-4">
                  <div className="mb-2 text-xs font-extrabold tracking-wide text-slate-700">
                    ESTADO GENERAL
                  </div>
                  <DonutChart data={donut} />
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-4">
                  <div className="mb-2 text-xs font-extrabold tracking-wide text-slate-700">
                    RESUMEN RÁPIDO
                  </div>
                  <div className="grid gap-2 text-sm text-slate-700">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold">Estructura</span>
                      <span className="font-extrabold">34%</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="font-semibold">Arquitectura</span>
                      <span className="font-extrabold">78%</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="font-semibold">MEP</span>
                      <span className="font-extrabold">47%</span>
                    </div>
                  </div>
                  <div className="mt-2 text-[11px] text-slate-500">(Valores demo)</div>
                </div>
              </div>

              {/* S-Curve */}
              <div className="mt-4">
                <SCurveChart planned={sCurve.planned} real={sCurve.real} />
              </div>
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}
