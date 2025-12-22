import React, { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import * as OBC from "@thatopen/components";
import { Loader2 } from "lucide-react";

type Props = {
  /** URL pública al IFC (desde /public). Ej: "/resources/models/volvo.ifc" */
  url: string;
  className?: string;

  /**
   * Fallback remoto (DEMO).
   * Si NO tienes worker.mjs local, usa el default:
   * https://thatopen.github.io/engine_fragment/resources/worker.mjs
   */
  workerUrl?: string;

  /** Carpeta pública donde están los .wasm de web-ifc. Ej: "/resources/wasm/" */
  wasmPath?: string;

  /** Texto header en esquina (opcional) */
  headerPrefix?: string;
};

function nowLabel() {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()} ${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
}

const DEFAULT_WORKER_URL =
  "https://thatopen.github.io/engine_fragment/resources/worker.mjs";

const IfcViewer: React.FC<Props> = ({
  url,
  className,
  workerUrl = DEFAULT_WORKER_URL,
  wasmPath = "/resources/wasm/",
  headerPrefix = "BIM Design Model",
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);

  // No peleamos con tipos cambiantes entre versiones:
  const componentsRef = useRef<any>(null);
  const worldRef = useRef<any>(null);

  const resizeObsRef = useRef<ResizeObserver | null>(null);

  const [status, setStatus] = useState<
    "idle" | "booting" | "loading" | "ready" | "error"
  >("idle");
  const [msg, setMsg] = useState("");

  const headerLabel = useMemo(() => `${headerPrefix} • ${nowLabel()}`, [headerPrefix]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let disposed = false;

    const boot = async () => {
      try {
        setStatus("booting");
        setMsg("Inicializando visor IFC...");

        // 1) Components
        const components = new (OBC as any).Components();
        componentsRef.current = components;

        // 2) World (sin genéricos por compatibilidad)
        const worlds = components.get((OBC as any).Worlds);
        const world = worlds.create();
        worldRef.current = world;

        // Scene/Renderer/Camera
        world.scene = new (OBC as any).SimpleScene(components);
        world.scene.setup?.(); // algunas versiones lo traen, otras no; por eso el optional

        world.renderer = new (OBC as any).SimpleRenderer(components, container);
        world.camera = new (OBC as any).OrthoPerspectiveCamera(components);

        // Fondo (en el three.Scene real)
        const threeScene: THREE.Scene = world.scene.three as THREE.Scene;
        threeScene.background = null;

        // Cámara inicial
        if (world.camera?.controls?.setLookAt) {
          await world.camera.controls.setLookAt(25, 18, 25, 0, 0, 0);
        }

        // 3) init engine
        components.init?.();

        // Grid (si existe el helper)
        try {
          const grids = components.get((OBC as any).Grids);
          grids.create(world);
        } catch {
          // si no existe en tu versión, no pasa nada (DEMO)
        }

        // Resize (usar renderer.three.setSize siempre)
        const ro = new ResizeObserver(() => {
          const w = container.clientWidth;
          const h = container.clientHeight;

          if (!world?.renderer?.three) return;
          world.renderer.three.setSize(w, h, false);

          const cam = world.camera?.three as
            | THREE.PerspectiveCamera
            | THREE.OrthographicCamera
            | undefined;

          if (cam && (cam as THREE.PerspectiveCamera).isPerspectiveCamera) {
            (cam as THREE.PerspectiveCamera).aspect = w / Math.max(h, 1);
          }
          cam?.updateProjectionMatrix?.();
        });
        ro.observe(container);
        resizeObsRef.current = ro;

        world.renderer.three.setSize(container.clientWidth, container.clientHeight, false);

        // 4) FragmentsManager (esto arregla: "initialize fragments first")
        const fragments = components.get((OBC as any).FragmentsManager);
        if (!fragments?.init) {
          throw new Error(
            "FragmentsManager no disponible en tu @thatopen/components. Verifica versión instalada."
          );
        }
        fragments.init(workerUrl);

        // Update en descanso de cámara (si existe controls)
        try {
          world.camera?.controls?.addEventListener?.("rest", () => {
            fragments.core?.update?.(true);
          });
        } catch {
          // no-op
        }

        // Cuando se setea un modelo fragmentado, lo agregamos al scene
        fragments.list?.onItemSet?.add?.(({ value: model }: any) => {
          try {
            model.useCamera?.(world.camera.three);
          } catch {
            // no-op
          }
          try {
            threeScene.add(model.object);
          } catch {
            // no-op
          }
          try {
            fragments.core?.update?.(true);
          } catch {
            // no-op
          }
        });

        // 5) IfcLoader
        const ifcLoader = components.get((OBC as any).IfcLoader);
        if (!ifcLoader) {
          throw new Error("IfcLoader no disponible en @thatopen/components.");
        }

        // setup wasm (según API)
        if (ifcLoader.setup) {
          await ifcLoader.setup({
            autoSetWasm: false,
            wasm: { path: wasmPath, absolute: true },
          });
        } else if (ifcLoader.settings?.wasm) {
          ifcLoader.settings.wasm = { path: wasmPath, absolute: true };
        } else if (ifcLoader.config?.wasm) {
          ifcLoader.config.wasm = { path: wasmPath, absolute: true };
        }

        setStatus("loading");
        setMsg("Cargando IFC...");

        const res = await fetch(url);
        if (!res.ok) throw new Error(`No se pudo cargar IFC: ${res.status} ${res.statusText}`);
        const data = await res.arrayBuffer();
        if (disposed) return;

        const buffer = new Uint8Array(data);

        // Carga (signature puede variar entre versiones)
        if (typeof ifcLoader.load === "function") {
          // Intento 1: forma "engine_fragment" (buffer, ...opts)
          try {
            await ifcLoader.load(buffer, false, "model");
          } catch {
            // Intento 2: forma simple (buffer)
            await ifcLoader.load(buffer);
          }
        } else {
          throw new Error("IfcLoader.load no es una función en esta versión.");
        }

        if (disposed) return;

        setStatus("ready");
        setMsg("");
      } catch (e: any) {
        setStatus("error");
        setMsg(e?.message || "Error inicializando IFC Viewer");
      }
    };

    boot();

    return () => {
      disposed = true;

      try {
        resizeObsRef.current?.disconnect();
      } catch {
        // no-op
      }
      resizeObsRef.current = null;

      try {
        componentsRef.current?.dispose?.();
      } catch {
        // no-op
      }

      componentsRef.current = null;
      worldRef.current = null;
    };
  }, [url, workerUrl, wasmPath]);

  return (
    <div className={["relative h-full w-full", className || ""].join(" ")}>
      {/* Header */}
      <div className="absolute left-3 top-3 z-10 rounded-xl bg-[#0b2a6f] px-4 py-2 text-xs font-extrabold text-white shadow">
        {headerLabel}
      </div>

      {/* Render target */}
      <div ref={containerRef} className="h-full w-full rounded-2xl bg-white" />

      {/* Overlay loading/error */}
      {(status === "booting" || status === "loading" || status === "error") && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center rounded-2xl bg-white/65">
          <div className="pointer-events-auto rounded-2xl border border-slate-200 bg-white px-5 py-4 shadow-xl">
            <div className="flex items-center gap-3">
              {status !== "error" ? (
                <Loader2 className="h-5 w-5 animate-spin text-slate-700" />
              ) : (
                <div className="h-3 w-3 rounded-full bg-red-500" />
              )}
              <div className="text-sm font-semibold text-slate-800">
                {status === "error" ? "Error" : "Procesando"}
              </div>
            </div>
            <div className="mt-2 max-w-[520px] text-xs text-slate-600">
              {msg || "—"}
            </div>
            {status === "error" && (
              <div className="mt-2 text-[11px] text-slate-500">
                Tip DEMO: si el worker remoto falla por red/CORS, usa una VPN o cambia a
                host local con worker.mjs.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default IfcViewer;
