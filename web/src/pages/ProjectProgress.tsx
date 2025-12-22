import { useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Palette, Ruler, Camera, Tag, X } from "lucide-react";

import { PointCloudViewer } from "../components/PointCloudViewer";
import type { ViewerApi, ColorMode, ToolMode, TagPayload } from "../components/PointCloudViewer";

import IfcViewer from "../components/IfcViewer";

type RfiForm = {
  reporterName: string;
  reporterRole: string;
  type: "RFI" | "ISSUE" | "SAFETY" | "QUALITY" | "OTHER";
  description: string;
};

function pill(active: boolean) {
  return [
    "rounded-xl px-3 py-2 text-xs font-semibold transition",
    active
      ? "bg-[#0b2a6f] text-white"
      : "border border-slate-300 bg-white text-slate-700 hover:bg-slate-50",
  ].join(" ");
}

function todayStamp() {
  const d = new Date();
  const pad = (n: number) => `${n}`.padStart(2, "0");
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()} ${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
}

export default function ProjectProgress() {
  const nav = useNavigate();

  // PointCloud Viewer ref
  const viewerRef = useRef<ViewerApi>(null);

  const [colorMode, setColorMode] = useState<ColorMode>("rgb");
  const [toolMode, setToolMode] = useState<ToolMode>("none");

  // Modal Tag/RFI
  const [tagOpen, setTagOpen] = useState(false);
  const [tagPayload, setTagPayload] = useState<TagPayload | null>(null);
  const [form, setForm] = useState<RfiForm>({
    reporterName: "",
    reporterRole: "",
    type: "RFI",
    description: "",
  });

  // minimap
  const minimapSrc = useMemo(() => "/resources/buildings/MINIMAP_PLACEHOLDER.jpg", []);

  // precargas
  const sampleCloudUrl = useMemo(() => "/resources/pointclouds/654_brembo_mizar.ply", []);
  const sampleIfcUrl = useMemo(() => "/resources/models/volvo.ifc", []);

  const stamp = useMemo(() => todayStamp(), []);

  function applyColor(m: ColorMode) {
    setColorMode(m);
    viewerRef.current?.setColorMode(m);
  }

  function applyTool(m: ToolMode) {
    setToolMode(m);
    viewerRef.current?.setToolMode(m);
  }

  function doScreenshotDownload() {
    const dataUrl = viewerRef.current?.takeScreenshot();
    if (!dataUrl) return;
    const a = document.createElement("a");
    a.href = dataUrl;
    a.download = `pointcloud_${new Date().toISOString().replaceAll(":", "-")}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  }

  function onTagRequested(payload: TagPayload) {
    setTagPayload(payload);
    setTagOpen(true);
  }

  function submitRfi() {
    if (!tagPayload) return;

    alert(
      [
        "RFI/ISSUE creado (POC)",
        `Tipo: ${form.type}`,
        `Reportante: ${form.reporterName} (${form.reporterRole})`,
        `Punto: X=${tagPayload.point.x.toFixed(3)} Y=${tagPayload.point.y.toFixed(
          3
        )} Z=${tagPayload.point.z.toFixed(3)}`,
        `Descripción: ${form.description || "(sin descripción)"}`,
      ].join("\n")
    );

    setTagOpen(false);
    setTagPayload(null);
    setForm({ reporterName: "", reporterRole: "", type: "RFI", description: "" });
    applyTool("none");
  }

  return (
    <div className="min-h-screen bg-white">
      <div className="mx-auto max-w-[1500px] px-6 py-6">
        {/* GLOBAL HEADER */}
        <div className="mb-6 flex items-center justify-between rounded-3xl border border-slate-200 bg-white px-6 py-5 shadow-sm">
          <div className="text-xl font-extrabold tracking-tight text-slate-900">
            GLOBAL PROJECT PROGRESS CONSOLE
          </div>

          <button
            className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            onClick={() => nav("/")}
            type="button"
          >
            HOME
          </button>
        </div>

        <div className="grid grid-cols-12 gap-6">
          {/* LEFT SIDEBAR */}
          <aside className="col-span-12 lg:col-span-3">
            {/* ✅ FIX Z-INDEX TOOLTIP: eleva el stacking del sidebar */}
            <div className="relative z-50 flex flex-col gap-4">
              {/* Logo */}
              <div className="rounded-2xl bg-[#0b2a6f] p-4 shadow">
                <img
                  src="/resources/grupogp_logo.jpg"
                  alt="Grupo GP"
                  className="h-12 w-auto"
                />
              </div>

              {/* MINIMAP (Hover Zoom Panel) */}
              {/* ✅ FIX Z-INDEX TOOLTIP: isolation para control de stacking */}
              <div className="isolate rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                <div className="flex items-center justify-between gap-3">
                  <div className="text-xs font-bold tracking-wide text-slate-600">
                    MINIMAP
                  </div>
                  <div className="text-[11px] text-slate-500">
                    Hover para zoom (+30%).
                  </div>
                </div>

                <div className="relative mt-3 group">
                  <div className="overflow-hidden rounded-xl bg-slate-100 border border-slate-200">
                    <img
                      src={minimapSrc}
                      alt="Minimap"
                      className="h-56 w-full object-cover"
                    />
                  </div>

                  {/* Tags miniatura (más chicos para que se entiendan en minimap angosto) */}
                  <button
                    className="absolute left-[12%] top-[28%] rounded-full bg-amber-50 px-2 py-1 text-[10px] font-extrabold text-slate-900 shadow hover:bg-amber-100"
                    onClick={() => nav("/showroom/biw")}
                    title="Showroom: Body In White"
                    type="button"
                  >
                    SHOWROOM
                  </button>

                  <button
                    className="absolute left-[55%] top-[28%] rounded-full bg-amber-50 px-2 py-1 text-[10px] font-extrabold text-slate-900 shadow hover:bg-amber-100"
                    onClick={() => nav("/showroom/paint")}
                    title="Showroom: Paint Shop"
                    type="button"
                  >
                    SHOWROOM
                  </button>

                  <button
                    className="absolute left-[8%] top-[60%] rounded-full bg-amber-50 px-2 py-1 text-[10px] font-extrabold text-slate-900 shadow hover:bg-amber-100"
                    onClick={() => nav("/showroom/chassis")}
                    title="Showroom: Chassis"
                    type="button"
                  >
                    SHOWROOM
                  </button>

                  <button
                    className="absolute left-[36%] top-[73%] rounded-full bg-amber-50 px-2 py-1 text-[10px] font-extrabold text-slate-900 shadow hover:bg-amber-100"
                    onClick={() => nav("/showroom/offices")}
                    title="Showroom: Offices"
                    type="button"
                  >
                    SHOWROOM
                  </button>

                  <button
                    className="absolute left-[60%] top-[80%] rounded-full bg-amber-50 px-2 py-1 text-[10px] font-extrabold text-slate-900 shadow hover:bg-amber-100"
                    onClick={() => nav("/showroom/parking")}
                    title="Showroom: Parking"
                    type="button"
                  >
                    SHOWROOM
                  </button>

                  {/* Panel flotante */}
                  {/* ✅ FIX Z-INDEX TOOLTIP: z MUY alto para que quede arriba del canvas */}
                  <div
                    className="
                      pointer-events-none absolute left-0 top-0 hidden
                      group-hover:block
                      lg:left-[calc(100%+12px)]
                      z-[9999]
                    "
                  >
                    <div className="absolute -inset-3 rounded-2xl bg-white/80 blur-sm" />
                    <div
                      className="
                        pointer-events-auto relative
                        w-[520px] max-w-[70vw]
                        rounded-2xl border border-slate-200 bg-white shadow-2xl
                        p-3
                      "
                    >
                      <div className="mb-2 flex items-center justify-between">
                        <div className="text-xs font-extrabold text-slate-800">
                          MINIMAP (ZOOM)
                        </div>
                        <div className="text-[11px] text-slate-500">
                          Click en tags para abrir Showroom
                        </div>
                      </div>

                      <div className="relative overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
                        <img
                          src={minimapSrc}
                          alt="Minimap Zoom"
                          className="h-[360px] w-full object-cover"
                        />

                        <button
                          className="absolute left-[12%] top-[28%] rounded-full bg-amber-50 px-3 py-2 text-[11px] font-extrabold text-slate-900 shadow hover:bg-amber-100"
                          onClick={() => nav("/showroom/biw")}
                          type="button"
                        >
                          SHOWROOM
                        </button>

                        <button
                          className="absolute left-[55%] top-[28%] rounded-full bg-amber-50 px-3 py-2 text-[11px] font-extrabold text-slate-900 shadow hover:bg-amber-100"
                          onClick={() => nav("/showroom/paint")}
                          type="button"
                        >
                          SHOWROOM
                        </button>

                        <button
                          className="absolute left-[8%] top-[60%] rounded-full bg-amber-50 px-3 py-2 text-[11px] font-extrabold text-slate-900 shadow hover:bg-amber-100"
                          onClick={() => nav("/showroom/chassis")}
                          type="button"
                        >
                          SHOWROOM
                        </button>

                        <button
                          className="absolute left-[36%] top-[73%] rounded-full bg-amber-50 px-3 py-2 text-[11px] font-extrabold text-slate-900 shadow hover:bg-amber-100"
                          onClick={() => nav("/showroom/offices")}
                          type="button"
                        >
                          SHOWROOM
                        </button>

                        <button
                          className="absolute left-[60%] top-[80%] rounded-full bg-amber-50 px-3 py-2 text-[11px] font-extrabold text-slate-900 shadow hover:bg-amber-100"
                          onClick={() => nav("/showroom/parking")}
                          type="button"
                        >
                          SHOWROOM
                        </button>
                      </div>

                      <div className="mt-2 text-[11px] text-slate-500">
                        POC: tags hardcodeados. Siguiente fase: metadata por edificio.
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-2 text-[11px] text-slate-500">
                  Mapa estático + tags interactivos (POC).
                </div>
              </div>

              {/* CONTROLS (solo afectan pointcloud) */}
              <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                <div className="flex items-center gap-2 text-xs font-bold tracking-wide text-slate-600">
                  <Palette className="h-4 w-4" />
                  CONTROLS (LiDAR)
                </div>

                <div className="mt-3">
                  <div className="mb-2 text-[11px] font-semibold text-slate-500">
                    Visualización
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    <button className={pill(colorMode === "rgb")} onClick={() => applyColor("rgb")} type="button">
                      RGB
                    </button>

                    <button className={pill(colorMode === "scalarZ")} onClick={() => applyColor("scalarZ")} type="button">
                      Scalar Z
                    </button>

                    <button className={pill(colorMode === "scalarX")} onClick={() => applyColor("scalarX")} type="button">
                      Scalar X
                    </button>
                  </div>

                  <div className="mt-2 text-[11px] text-slate-500">
                    Nota: si tu LAS no trae color, RGB usa fallback por Z.
                  </div>
                </div>

                <div className="mt-5">
                  <div className="mb-2 text-[11px] font-semibold text-slate-500">
                    Herramientas
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      className={pill(toolMode === "measure")}
                      onClick={() => applyTool(toolMode === "measure" ? "none" : "measure")}
                      title="Selecciona 2 puntos para medir distancia"
                      type="button"
                    >
                      <span className="flex items-center justify-center gap-2">
                        <Ruler className="h-4 w-4" />
                        Medir
                      </span>
                    </button>

                    <button className={pill(false)} onClick={doScreenshotDownload} title="Descarga screenshot del visor" type="button">
                      <span className="flex items-center justify-center gap-2">
                        <Camera className="h-4 w-4" />
                        Screenshot
                      </span>
                    </button>

                    <button
                      className={pill(toolMode === "tag")}
                      onClick={() => applyTool(toolMode === "tag" ? "none" : "tag")}
                      title="Click en un punto para crear RFI/Issue"
                      type="button"
                    >
                      <span className="flex items-center justify-center gap-2">
                        <Tag className="h-4 w-4" />
                        Tag / RFI
                      </span>
                    </button>

                    <button
                      className={pill(false)}
                      onClick={() => viewerRef.current?.clearMeasurements()}
                      title="Elimina la línea de medición"
                      type="button"
                    >
                      Limpiar
                    </button>
                  </div>

                  <div className="mt-2 text-[11px] text-slate-500">
                    Orbit con mouse. Herramientas: click en el visor.
                  </div>
                </div>
              </div>
            </div>
          </aside>

          {/* MAIN: 2 visores */}
          <main className="col-span-12 lg:col-span-9">
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              {/* LEFT: PointCloud */}
              <section className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm">
                <div className="mb-3 flex items-center justify-between gap-3 rounded-2xl bg-[#0b2a6f] px-4 py-3 text-white">
                  <div className="text-xs font-bold tracking-wide">
                    GLOBAL REAL PROGRESS: 88% <span className="opacity-80">| {stamp}</span>
                  </div>

                  <button
                    className="inline-flex items-center gap-2 rounded-xl bg-white/15 px-4 py-2 text-xs font-extrabold text-white ring-1 ring-white/15 hover:bg-white/20"
                    type="button"
                    onClick={() => {
                      // placeholder: ya tienes el modal de maximizar en tu versión,
                      // aquí lo dejamos como “no-op” si ya existe en tu rama.
                    }}
                  >
                    MAXIMIZAR
                  </button>
                </div>

                <div className="mb-3 text-sm font-semibold text-slate-800">
                  Drone Aerial LiDAR
                </div>

                <div className="h-[58vh] overflow-hidden rounded-2xl border border-slate-200">
                  <PointCloudViewer
                    ref={viewerRef}
                    className="h-full w-full"
                    onTag={onTagRequested}
                    defaultUrl={sampleCloudUrl}
                  />
                </div>

                <div className="mt-3 rounded-2xl bg-[#7fbf2f] px-4 py-3 text-center text-sm font-extrabold text-white">
                  CONCRETE SLABS = 100% &nbsp;&nbsp; ROOF CLADDING = 96% &nbsp;&nbsp; FACADE PANEL = 100%
                  <br />
                  STEEL STRUCTURE = 100% &nbsp;&nbsp; ROOF INSULATION = 88%
                </div>
              </section>

              {/* RIGHT: IFC */}
              <section className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm">
                <div className="mb-3 flex items-center justify-between gap-3 rounded-2xl bg-[#0b2a6f] px-4 py-3 text-white">
                  <div className="text-xs font-bold tracking-wide">
                    GLOBAL PLANNED PROGRESS: 88% <span className="opacity-80">| {stamp}</span>
                  </div>

                  <button
                    className="inline-flex items-center gap-2 rounded-xl bg-white/15 px-4 py-2 text-xs font-extrabold text-white ring-1 ring-white/15 hover:bg-white/20"
                    type="button"
                    onClick={() => {
                      // placeholder: igual que arriba
                    }}
                  >
                    MAXIMIZAR
                  </button>
                </div>

                <div className="mb-3 text-sm font-semibold text-slate-800">
                  BIM Design Model
                </div>

                <div className="h-[58vh] overflow-hidden rounded-2xl border border-slate-200">
                  <IfcViewer
                    className="h-full w-full"
                    url={sampleIfcUrl}
                    wasmPath="/resources/wasm/"
                    headerPrefix="BIM Design Model"
                  />
                </div>

                <div className="mt-3 rounded-2xl bg-[#0b2a6f] px-4 py-3 text-center text-sm font-extrabold text-white">
                  CONCRETE SLABS = 89% &nbsp;&nbsp; ROOF CLADDING = 96% &nbsp;&nbsp; FACADE PANEL = 87%
                  <br />
                  STEEL STRUCTURE = 99% &nbsp;&nbsp; ROOF INSULATION = 77%
                </div>
              </section>
            </div>
          </main>
        </div>
      </div>

      {/* MODAL: TAG / RFI / ISSUE */}
      {tagOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-[900px] overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
              <div>
                <div className="text-lg font-extrabold text-slate-900">
                  Crear RFI / ISSUE (POC)
                </div>
                <div className="text-sm text-slate-500">
                  Click capturado en el visor. Completa el formulario.
                </div>
              </div>

              <button
                className="rounded-xl p-2 hover:bg-slate-100"
                onClick={() => {
                  setTagOpen(false);
                  setTagPayload(null);
                  applyTool("none");
                }}
                type="button"
              >
                <X className="h-5 w-5 text-slate-600" />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-4 p-5 lg:grid-cols-2">
              {/* Left: screenshot */}
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                <div className="text-xs font-bold tracking-wide text-slate-600">
                  CAPTURA
                </div>

                <div className="mt-3 overflow-hidden rounded-xl border border-slate-200 bg-white">
                  {tagPayload?.screenshotDataUrl ? (
                    <img
                      src={tagPayload.screenshotDataUrl}
                      alt="Screenshot"
                      className="w-full object-contain"
                    />
                  ) : (
                    <div className="h-64" />
                  )}
                </div>

                <div className="mt-2 text-[11px] text-slate-500">
                  Punto:{" "}
                  {tagPayload
                    ? `X=${tagPayload.point.x.toFixed(3)} Y=${tagPayload.point.y.toFixed(
                        3
                      )} Z=${tagPayload.point.z.toFixed(3)}`
                    : "—"}
                </div>
              </div>

              {/* Right: form */}
              <div className="rounded-xl border border-slate-200 bg-white p-4">
                <div className="text-xs font-bold tracking-wide text-slate-600">
                  FORMULARIO
                </div>

                <div className="mt-3 grid gap-3">
                  <div>
                    <label className="text-xs font-semibold text-slate-600">
                      Nombre del reportante
                    </label>
                    <input
                      className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                      value={form.reporterName}
                      onChange={(e) =>
                        setForm({ ...form, reporterName: e.target.value })
                      }
                      placeholder="Ej. Fabian Banuet"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-slate-600">
                      Puesto del reportante
                    </label>
                    <input
                      className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                      value={form.reporterRole}
                      onChange={(e) =>
                        setForm({ ...form, reporterRole: e.target.value })
                      }
                      placeholder="Ej. BIM / VDC Manager"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-slate-600">
                      Tipo
                    </label>
                    <select
                      className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                      value={form.type}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          type: e.target.value as RfiForm["type"],
                        })
                      }
                    >
                      <option value="RFI">RFI</option>
                      <option value="ISSUE">ISSUE</option>
                      <option value="SAFETY">SAFETY</option>
                      <option value="QUALITY">QUALITY</option>
                      <option value="OTHER">OTHER</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-slate-600">
                      Descripción
                    </label>
                    <textarea
                      className="mt-1 h-28 w-full resize-none rounded-xl border border-slate-300 px-3 py-2 text-sm"
                      value={form.description}
                      onChange={(e) =>
                        setForm({ ...form, description: e.target.value })
                      }
                      placeholder="Describe la incidencia o request..."
                    />
                  </div>

                  <div className="flex items-center justify-end gap-3 pt-2">
                    <button
                      className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                      onClick={() => {
                        setTagOpen(false);
                        setTagPayload(null);
                        applyTool("none");
                      }}
                      type="button"
                    >
                      Cancelar
                    </button>

                    <button
                      className="rounded-xl bg-[#0b2a6f] px-4 py-2 text-sm font-semibold text-white hover:opacity-95"
                      onClick={submitRfi}
                      type="button"
                    >
                      Crear
                    </button>
                  </div>

                  <div className="text-[11px] text-slate-500">
                    POC: por ahora solo confirma. Siguiente fase: persistencia/export.
                  </div>
                </div>
              </div>
            </div>

            <div className="border-t border-slate-200 px-5 py-3 text-[11px] text-slate-500">
              Tip: Activa “Medir” para distancia 2 puntos. Activa “Tag/RFI” y haz
              click sobre un punto para abrir este formulario.
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
