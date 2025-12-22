import { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { Ambulance, Clock, HardHat, Leaf } from "lucide-react";

type ManpowerPoint = {
  week: "W44" | "W45" | "W46" | "W47" | "W48" | "W49";
  workers: number;
  gpStaff: number;
  escala: number;
};

function CardShell({
  title,
  right,
  children,
}: {
  title?: string;
  right?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      {(title || right) && (
        <div className="mb-4 flex items-center justify-between gap-4">
          {title ? (
            <div className="text-sm font-extrabold tracking-wide text-slate-700">
              {title}
            </div>
          ) : (
            <div />
          )}
          {right ? <div>{right}</div> : null}
        </div>
      )}
      {children}
    </div>
  );
}

function HighlightPill({
  icon,
  value,
  label,
}: {
  icon: React.ReactNode;
  value: string;
  label: string;
}) {
  return (
    <div className="flex items-center gap-4 rounded-full border-2 border-[#0b2a6f] px-6 py-4">
      <div className="shrink-0">{icon}</div>
      <div className="leading-tight">
        <div className="text-lg font-extrabold text-slate-900">{value}</div>
        <div className="text-sm font-semibold text-slate-700">{label}</div>
      </div>
    </div>
  );
}

function StackedBarChart({ data }: { data: ManpowerPoint[] }) {
  // SVG chart (sobrio, sin libs)
  const W = 520;
  const H = 260;
  const padL = 44;
  const padR = 16;
  const padT = 18;
  const padB = 34;

  const maxY = 1800; // como en la imagen (0–1,800)
  const innerW = W - padL - padR;
  const innerH = H - padT - padB;

  const barCount = data.length;
  const gap = 22;
  const barW = (innerW - gap * (barCount - 1)) / barCount;

  const y = (v: number) => padT + (1 - v / maxY) * innerH;

  const gridTicks = [0, 100, 200, 300, 400, 500, 600, 700, 800, 900, 1000, 1100, 1200, 1300, 1400, 1500, 1600, 1700, 1800];

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-[260px] w-full">
      {/* grid */}
      {gridTicks.map((t) => (
        <g key={t}>
          <line
            x1={padL}
            x2={W - padR}
            y1={y(t)}
            y2={y(t)}
            stroke={t % 200 === 0 ? "#e2e8f0" : "#f1f5f9"}
            strokeWidth="1"
          />
          {t % 100 === 0 && (
            <text
              x={padL - 8}
              y={y(t) + 4}
              textAnchor="end"
              fontSize="10"
              fill="#64748b"
            >
              {t.toLocaleString()}
            </text>
          )}
        </g>
      ))}

      {/* axis */}
      <line x1={padL} y1={padT} x2={padL} y2={H - padB} stroke="#cbd5e1" />
      <line x1={padL} y1={H - padB} x2={W - padR} y2={H - padB} stroke="#cbd5e1" />

      {/* bars */}
      {data.map((d, i) => {
        const x0 = padL + i * (barW + gap);

        const total = d.workers + d.gpStaff + d.escala;

        const yTotal = y(total);
        const yWorkersTop = y(d.workers);
        const yWorkersPlusStaff = y(d.workers + d.gpStaff);

        // heights in px
        const hWorkers = (H - padB) - yWorkersTop;
        const hStaff = yWorkersTop - yWorkersPlusStaff;
        const hEscala = yWorkersPlusStaff - yTotal;

        return (
          <g key={d.week}>
            {/* Workers (verde) */}
            <rect
              x={x0}
              y={yWorkersTop}
              width={barW}
              height={hWorkers}
              fill="#84cc16"
            />

            {/* GP Staff (azul oscuro) */}
            <rect
              x={x0}
              y={yWorkersPlusStaff}
              width={barW}
              height={hStaff}
              fill="#0b2a6f"
            />

            {/* Escala (naranja delgado) */}
            <rect
              x={x0}
              y={yTotal}
              width={barW}
              height={hEscala}
              fill="#f97316"
            />

            {/* x labels */}
            <text
              x={x0 + barW / 2}
              y={H - 14}
              textAnchor="middle"
              fontSize="11"
              fill="#64748b"
              fontWeight={700}
            >
              {d.week}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

export default function Safety() {
  const nav = useNavigate();

  // ✅ Datos EXACTOS solicitados (de la imagen)
  const highlights = useMemo(
    () => ({
      daysWithoutAccidents: "134d",
      manHoursToDate: "1,259,700",
    }),
    []
  );

  // ✅ MANPOWER (W44–W49) — valores plausibles para replicar la gráfica.
  // Week49 coincide con el bloque "Week 49 - 2025": 1,660 + 97 + 11 = 1,768
  const manpower: ManpowerPoint[] = useMemo(
    () => [
      { week: "W44", workers: 1450, gpStaff: 90, escala: 10 }, // ~1550
      { week: "W45", workers: 1540, gpStaff: 98, escala: 11 }, // ~1649
      { week: "W46", workers: 1620, gpStaff: 100, escala: 12 }, // ~1732
      { week: "W47", workers: 1590, gpStaff: 96, escala: 12 }, // ~1698
      { week: "W48", workers: 1575, gpStaff: 95, escala: 11 }, // ~1681
      { week: "W49", workers: 1660, gpStaff: 97, escala: 11 }, // 1768 (EXACTO)
    ],
    []
  );

  const week49 = useMemo(
    () => ({
      label: "Week 49 -2025",
      workers: 1660,
      gpStaff: 97,
      escala: 11,
      total: 1768,
    }),
    []
  );

  const leed = useMemo(
    () => ({
      title: "LEED Progress: v4 for BD+C",
      goal: "Certified",
      creditsAchieved: 21,
      targetCredits: 30,
      targetNote: "(In design process)",
      creditsUnderAnalysis: 7,
      creditsUnderAnalysisDifficult: 16,
    }),
    []
  );

  return (
    <div className="min-h-screen bg-white">
      {/* Top header */}
      <div className="w-full bg-[#062a86]">
        <div className="mx-auto max-w-[1400px] px-6 py-4">
          <div className="flex items-center justify-between gap-4">
            {/* Center pill title */}
            <div className="flex-1">
              <div className="mx-auto w-fit rounded-full bg-[#0b2a6f] px-10 py-3">
                <div className="text-center text-3xl font-extrabold tracking-wide text-white">
                  SAFETY AND ENVIRONMENTAL
                </div>
              </div>
            </div>

            {/* GP logo right (si lo tienes en public/resources) */}
            <div className="hidden shrink-0 md:block">
              <img
                src="/resources/grupogp_logo.jpg"
                alt="GP"
                className="h-10 w-auto rounded-lg bg-white/10 p-1"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="mx-auto max-w-[1400px] px-6 py-8">
        {/* Return */}
        <div className="mb-6 flex items-center justify-end">
          <button
            className="rounded-xl border border-slate-300 bg-white px-5 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            onClick={() => nav("/")}
          >
            RETURN
          </button>
        </div>

        {/* Highlights */}
        <div className="mb-8">
          <div className="mb-4 text-3xl font-light tracking-wide text-slate-700">
            HIGHLIGHTS
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <HighlightPill
              icon={<Ambulance className="h-8 w-8 text-[#0b2a6f]" />}
              value={highlights.daysWithoutAccidents}
              label="without accidents"
            />
            <HighlightPill
              icon={<Clock className="h-8 w-8 text-[#0b2a6f]" />}
              value={highlights.manHoursToDate}
              label="man hours to date"
            />
          </div>
        </div>

        {/* Main grid (como la lámina) */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          {/* Left: Manpower chart */}
          <CardShell>
            <div className="mb-4 text-3xl font-light tracking-wide text-slate-700">
              MANPOWER
            </div>
            <StackedBarChart data={manpower} />
          </CardShell>

          {/* Middle: Week 49 */}
          <CardShell>
            <div className="mb-6 text-center text-2xl font-medium text-[#0b2a6f]">
              {week49.label}
            </div>

            <div className="mx-auto grid max-w-[360px] gap-5">
              <div className="flex items-center gap-4">
                <HardHat className="h-10 w-10 text-slate-700" />
                <div className="flex-1">
                  <div className="text-sm font-extrabold text-[#0b2a6f]">
                    WORKERS
                  </div>
                </div>
                <div className="text-xl font-medium text-[#0b2a6f]">
                  {week49.workers.toLocaleString()}
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className="h-10 w-10 rounded-xl border border-slate-200 bg-slate-50" />
                <div className="flex-1">
                  <div className="text-sm font-extrabold text-[#0b2a6f]">
                    GP STAFF
                  </div>
                </div>
                <div className="text-xl font-medium text-[#0b2a6f]">
                  {week49.gpStaff.toLocaleString()}
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className="h-10 w-10 rounded-xl border border-slate-200 bg-slate-50" />
                <div className="flex-1">
                  <div className="text-sm font-extrabold text-[#0b2a6f]">
                    ESCALA
                  </div>
                </div>
                <div className="text-xl font-medium text-[#0b2a6f]">
                  {week49.escala.toLocaleString()}
                </div>
              </div>

              <div className="pt-6 text-center text-2xl font-semibold text-[#0b2a6f]">
                {week49.total.toLocaleString()}
              </div>
            </div>
          </CardShell>

          {/* Right: LEED */}
          <CardShell>
            <div className="mb-4 flex items-center gap-4">
              <Leaf className="h-10 w-10 text-slate-700" />
              <div className="text-2xl font-medium text-slate-700">
                {leed.title}
              </div>
            </div>

            <ul className="grid gap-4 text-lg text-slate-600">
              <li className="flex gap-3">
                <span className="mt-2 h-2 w-2 rounded-full bg-slate-400" />
                <div>
                  <span className="font-extrabold text-slate-700">
                    Goal:{" "}
                  </span>
                  <span className="font-extrabold underline">{leed.goal}</span>
                </div>
              </li>

              <li className="flex gap-3">
                <span className="mt-2 h-2 w-2 rounded-full bg-slate-400" />
                <div>
                  <span className="font-extrabold text-slate-700">
                    Credits Achieved:{" "}
                  </span>
                  <span>{leed.creditsAchieved} Credits</span>
                </div>
              </li>

              <li className="flex gap-3">
                <span className="mt-2 h-2 w-2 rounded-full bg-slate-400" />
                <div>
                  <span className="font-extrabold text-slate-700">
                    Target Credits:{" "}
                  </span>
                  <span className="underline">
                    {leed.targetCredits} Credits{" "}
                  </span>
                  <span className="italic">{leed.targetNote}</span>
                </div>
              </li>

              <li className="flex gap-3">
                <span className="mt-2 h-2 w-2 rounded-full bg-slate-400" />
                <div>
                  <span className="font-extrabold text-slate-700">
                    Credits under Analysis:{" "}
                  </span>
                  <span>{leed.creditsUnderAnalysis} Credits</span>
                </div>
              </li>

              <li className="flex gap-3">
                <span className="mt-2 h-2 w-2 rounded-full bg-slate-400" />
                <div>
                  <span className="font-extrabold text-slate-700">
                    Credits under Analysis Difficult:{" "}
                  </span>
                  <span>{leed.creditsUnderAnalysisDifficult} Credits</span>
                </div>
              </li>
            </ul>
          </CardShell>
        </div>
      </div>
    </div>
  );
}
