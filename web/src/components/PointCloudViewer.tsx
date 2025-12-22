import React, {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from "react";

import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { PLYLoader } from "three/examples/jsm/loaders/PLYLoader.js";

export type ColorMode = "rgb" | "scalarZ" | "scalarX";
export type ToolMode = "none" | "measure" | "tag";

export type TagPayload = {
  point: { x: number; y: number; z: number };
  screenshotDataUrl?: string;
};

export type ViewerApi = {
  setColorMode: (m: ColorMode) => void;
  setToolMode: (m: ToolMode) => void;
  takeScreenshot: () => string | null;
  clearMeasurements: () => void;
};

type Props = {
  className?: string;
  onTag?: (payload: TagPayload) => void;
  /** URL pública dentro de /public, ej. "/resources/pointclouds/654_brembo_mizar.ply" */
  defaultUrl?: string;
};

function clamp01(v: number) {
  return Math.max(0, Math.min(1, v));
}

function scalarColor(t: number) {
  // gradiente simple azul->cian->verde->amarillo->rojo
  const c = new THREE.Color();
  const x = clamp01(t);

  if (x < 0.25) c.setRGB(0, x / 0.25, 1);
  else if (x < 0.5) c.setRGB(0, 1, 1 - (x - 0.25) / 0.25);
  else if (x < 0.75) c.setRGB((x - 0.5) / 0.25, 1, 0);
  else c.setRGB(1, 1 - (x - 0.75) / 0.25, 0);

  return c;
}

export const PointCloudViewer = forwardRef<ViewerApi, Props>(function PointCloudViewer(
  { className, onTag, defaultUrl },
  ref
) {
  const mountRef = useRef<HTMLDivElement | null>(null);

  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);

  const pointsRef = useRef<THREE.Points | null>(null);
  const geomRef = useRef<THREE.BufferGeometry | null>(null);

  const animIdRef = useRef<number | null>(null);
  const roRef = useRef<ResizeObserver | null>(null);

  // ✅ para NO recargar si ya cargó el mismo defaultUrl
  const loadedUrlRef = useRef<string | null>(null);
  const loadingRef = useRef(false);

  const [status, setStatus] = useState<string>("Listo.");
  const [colorMode, setColorModeState] = useState<ColorMode>("rgb");
  const [toolMode, setToolModeState] = useState<ToolMode>("none");

  // medición
  const measurePts = useRef<THREE.Vector3[]>([]);
  const measureLineRef = useRef<THREE.Line | null>(null);

  // raycaster
  const raycaster = useMemo(() => new THREE.Raycaster(), []);
  const mouse = useMemo(() => new THREE.Vector2(), []);

  function resizeToContainer() {
    const host = mountRef.current;
    const r = rendererRef.current;
    const c = cameraRef.current;
    if (!host || !r || !c) return;

    const w = Math.max(1, host.clientWidth);
    const h = Math.max(1, host.clientHeight);

    r.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    r.setSize(w, h, false);

    c.aspect = w / h;
    c.updateProjectionMatrix();
  }

  function ensureThree() {
    const host = mountRef.current;
    if (!host) return;

    if (!rendererRef.current) {
      const r = new THREE.WebGLRenderer({
        antialias: true,
        preserveDrawingBuffer: true,
      });
      r.setClearColor(0xffffff, 1);
      rendererRef.current = r;
      host.appendChild(r.domElement);
    }

    if (!sceneRef.current) {
      sceneRef.current = new THREE.Scene();
    }

    if (!cameraRef.current) {
      const c = new THREE.PerspectiveCamera(55, 1, 0.01, 100000);
      c.position.set(2, 2, 2);
      cameraRef.current = c;
    }

    if (!controlsRef.current && rendererRef.current && cameraRef.current) {
      const ctrl = new OrbitControls(cameraRef.current, rendererRef.current.domElement);
      ctrl.enableDamping = true;
      ctrl.dampingFactor = 0.08;
      ctrl.screenSpacePanning = true;
      controlsRef.current = ctrl;
    }

    // luz suave
    if (
      sceneRef.current &&
      sceneRef.current.children.filter((x) => (x as any).isLight).length === 0
    ) {
      const amb = new THREE.AmbientLight(0xffffff, 0.9);
      sceneRef.current.add(amb);
    }

    // ✅ resize inicial + observer (para maximizar/minimizar sin recarga)
    resizeToContainer();

    if (!roRef.current) {
      roRef.current = new ResizeObserver(() => resizeToContainer());
      roRef.current.observe(host);
    }

    const animate = () => {
      const r = rendererRef.current;
      const s = sceneRef.current;
      const c = cameraRef.current;
      const ctrl = controlsRef.current;

      if (!r || !s || !c) return;

      ctrl?.update();
      r.render(s, c);
      animIdRef.current = requestAnimationFrame(animate);
    };

    animIdRef.current = requestAnimationFrame(animate);

    const handleWindowResize = () => resizeToContainer();
    window.addEventListener("resize", handleWindowResize);

    return () => {
      window.removeEventListener("resize", handleWindowResize);
      if (animIdRef.current != null) cancelAnimationFrame(animIdRef.current);
      animIdRef.current = null;

      try {
        roRef.current?.disconnect();
      } catch {
        // no-op
      }
      roRef.current = null;
    };
  }

  function setToolMode(m: ToolMode) {
    setToolModeState(m);
    if (m !== "measure") {
      measurePts.current = [];
    }
  }

  function clearMeasurements() {
    measurePts.current = [];
    if (measureLineRef.current && sceneRef.current) {
      sceneRef.current.remove(measureLineRef.current);
      measureLineRef.current.geometry.dispose();
      (measureLineRef.current.material as THREE.Material).dispose();
      measureLineRef.current = null;
    }
  }

  function takeScreenshot() {
    const r = rendererRef.current;
    if (!r) return null;
    return r.domElement.toDataURL("image/png");
  }

  function applyColorMode(m: ColorMode) {
    setColorModeState(m);

    const g = geomRef.current;
    const pts = pointsRef.current;
    if (!g || !pts) return;

    const pos = g.getAttribute("position") as THREE.BufferAttribute;
    const count = pos.count;

    let col = g.getAttribute("color") as THREE.BufferAttribute | null;
    if (!col || col.count !== count) {
      const arr = new Float32Array(count * 3);
      col = new THREE.BufferAttribute(arr, 3);
      g.setAttribute("color", col);
    }

    // bounds
    let minX = Infinity,
      maxX = -Infinity;
    let minZ = Infinity,
      maxZ = -Infinity;

    for (let i = 0; i < count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (z < minZ) minZ = z;
      if (z > maxZ) maxZ = z;
    }

    for (let i = 0; i < count; i++) {
      let c: THREE.Color;

      if (m === "rgb") {
        const r0 = col.getX(i);
        const g0 = col.getY(i);
        const b0 = col.getZ(i);
        const isZeroish = r0 === 0 && g0 === 0 && b0 === 0;

        if (!isZeroish) continue;

        const z = pos.getZ(i);
        const t = (z - minZ) / Math.max(1e-9, maxZ - minZ);
        c = scalarColor(t);
      } else if (m === "scalarZ") {
        const z = pos.getZ(i);
        const t = (z - minZ) / Math.max(1e-9, maxZ - minZ);
        c = scalarColor(t);
      } else {
        const x = pos.getX(i);
        const t = (x - minX) / Math.max(1e-9, maxX - minX);
        c = scalarColor(t);
      }

      col.setXYZ(i, c.r, c.g, c.b);
    }

    col.needsUpdate = true;

    const mat = pts.material as THREE.PointsMaterial;
    mat.vertexColors = true;
    mat.needsUpdate = true;
  }

  /** ✅ Fit más cercano (pero seguro) usando bounding sphere + FOV */
  function fitCameraToPoints(closeFactor = 1.05) {
    const cam = cameraRef.current;
    const ctrl = controlsRef.current;
    const g = geomRef.current;
    if (!cam || !ctrl || !g) return;

    g.computeBoundingSphere();
    const bs = g.boundingSphere;
    if (!bs) return;

    const center = bs.center.clone();
    const radius = Math.max(1e-6, bs.radius);

    // distancia para encuadrar esfera con FOV vertical
    const fovRad = (cam.fov * Math.PI) / 180;
    const dist = (radius / Math.sin(fovRad / 2)) * closeFactor;

    // dirección diagonal (estable para POC)
    const dir = new THREE.Vector3(1, 1, 1).normalize();

    cam.position.copy(center.clone().add(dir.multiplyScalar(dist)));
    cam.near = Math.max(0.01, dist / 500);
    cam.far = Math.max(1000, dist * 20);
    cam.updateProjectionMatrix();

    ctrl.target.copy(center);
    ctrl.minDistance = Math.max(radius * 0.05, 0.01);
    ctrl.maxDistance = Math.max(dist * 10, radius * 5);
    ctrl.update();
  }

  function disposeCurrentCloud() {
    const s = sceneRef.current;
    if (!s) return;

    clearMeasurements();

    if (pointsRef.current) {
      s.remove(pointsRef.current);
      const mat = pointsRef.current.material as THREE.Material;
      mat.dispose();
      pointsRef.current = null;
    }

    if (geomRef.current) {
      geomRef.current.dispose();
      geomRef.current = null;
    }
  }

  async function loadPlyFromUrl(url: string) {
    // ✅ no recargar si ya está cargado ese mismo URL
    if (loadedUrlRef.current === url && geomRef.current && pointsRef.current) {
      setStatus(`OK: ${url.split("/").pop()} (PLY)`);
      // por si el usuario cambió de tamaño, re-fit suave opcional:
      fitCameraToPoints(1.02);
      return;
    }

    if (loadingRef.current) return; // evita doble load
    loadingRef.current = true;

    try {
      setStatus(`Cargando sample: ${url} ...`);
      disposeCurrentCloud();

      const loader = new PLYLoader();

      await new Promise<void>((resolve, reject) => {
        loader.load(
          url,
          (geometry) => {
            geometry.computeVertexNormals?.();

            const material = new THREE.PointsMaterial({
              size: 0.01,
              vertexColors: true,
              sizeAttenuation: true,
            });

            const pos = geometry.getAttribute("position") as THREE.BufferAttribute;
            const count = pos.count;

            if (!geometry.getAttribute("color")) {
              const colors = new Float32Array(count * 3);
              geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));
            } else {
              const col = geometry.getAttribute("color") as THREE.BufferAttribute;

              // heurística: si el max > 1, asumimos 0-255
              let max = 0;
              for (let i = 0; i < Math.min(col.count, 2000); i++) {
                max = Math.max(max, col.getX(i), col.getY(i), col.getZ(i));
              }
              if (max > 1.5) {
                for (let i = 0; i < col.count; i++) {
                  col.setXYZ(i, col.getX(i) / 255, col.getY(i) / 255, col.getZ(i) / 255);
                }
                col.needsUpdate = true;
              }
            }

            const points = new THREE.Points(geometry, material);

            const s = sceneRef.current!;
            s.add(points);

            pointsRef.current = points;
            geomRef.current = geometry;

            // ✅ fit más “cercano”
            fitCameraToPoints(1.03);

            applyColorMode(colorMode);

            loadedUrlRef.current = url;
            setStatus(`OK: ${url.split("/").pop()} (PLY)`);
            resolve();
          },
          undefined,
          (err) => {
            setStatus(`Error cargando sample: ${String(err)}`);
            reject(err);
          }
        );
      });
    } finally {
      loadingRef.current = false;
    }
  }

  async function loadPlyFromFile(file: File) {
    setStatus(`Cargando: ${file.name} ...`);
    disposeCurrentCloud();

    const buf = await file.arrayBuffer();
    const loader = new PLYLoader();
    const geometry = loader.parse(buf);

    const pos = geometry.getAttribute("position") as THREE.BufferAttribute;
    const count = pos.count;

    const material = new THREE.PointsMaterial({
      size: 0.01,
      vertexColors: true,
      sizeAttenuation: true,
    });

    if (!geometry.getAttribute("color")) {
      const colors = new Float32Array(count * 3);
      geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    } else {
      const col = geometry.getAttribute("color") as THREE.BufferAttribute;
      let max = 0;
      for (let i = 0; i < Math.min(col.count, 2000); i++) {
        max = Math.max(max, col.getX(i), col.getY(i), col.getZ(i));
      }
      if (max > 1.5) {
        for (let i = 0; i < col.count; i++) {
          col.setXYZ(i, col.getX(i) / 255, col.getY(i) / 255, col.getZ(i) / 255);
        }
        col.needsUpdate = true;
      }
    }

    const points = new THREE.Points(geometry, material);
    sceneRef.current!.add(points);

    pointsRef.current = points;
    geomRef.current = geometry;

    // ✅ fit más “cercano”
    fitCameraToPoints(1.03);

    applyColorMode(colorMode);

    // si el usuario cargó archivo manual, “rompemos” el cache de defaultUrl
    loadedUrlRef.current = null;

    setStatus(`OK: ${file.name} (PLY)`);
  }

  function onCanvasClick(ev: MouseEvent) {
    const r = rendererRef.current;
    const cam = cameraRef.current;
    const pts = pointsRef.current;
    const g = geomRef.current;
    if (!r || !cam || !pts || !g) return;

    const rect = r.domElement.getBoundingClientRect();
    mouse.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
    mouse.y = -(((ev.clientY - rect.top) / rect.height) * 2 - 1);

    raycaster.setFromCamera(mouse, cam);

    const intersects = raycaster.intersectObject(pts, false);
    if (!intersects.length) return;

    const p = intersects[0].point.clone();

    if (toolMode === "measure") {
      measurePts.current.push(p);
      if (measurePts.current.length === 2) {
        const a = measurePts.current[0];
        const b = measurePts.current[1];

        const lineGeom = new THREE.BufferGeometry().setFromPoints([a, b]);
        const lineMat = new THREE.LineBasicMaterial({ color: 0x0b2a6f });
        const line = new THREE.Line(lineGeom, lineMat);

        if (measureLineRef.current && sceneRef.current) {
          sceneRef.current.remove(measureLineRef.current);
          measureLineRef.current.geometry.dispose();
          (measureLineRef.current.material as THREE.Material).dispose();
        }

        sceneRef.current!.add(line);
        measureLineRef.current = line;

        const dist = a.distanceTo(b);
        setStatus(`Medición: ${dist.toFixed(3)} m (unidades del dataset)`);

        measurePts.current = [];
      }
      return;
    }

    if (toolMode === "tag") {
      const screenshotDataUrl = takeScreenshot() || undefined;
      onTag?.({
        point: { x: p.x, y: p.y, z: p.z },
        screenshotDataUrl,
      });
      return;
    }
  }

  // Init three on mount
  useEffect(() => {
    const cleanup = ensureThree();
    const r = rendererRef.current;

    const onClick = (e: MouseEvent) => onCanvasClick(e);
    r?.domElement.addEventListener("click", onClick);

    return () => {
      r?.domElement.removeEventListener("click", onClick);
      cleanup?.();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Precarga automática cuando exista defaultUrl
  useEffect(() => {
    if (!defaultUrl) return;

    // ✅ si ya está cargado ese mismo url, no hagas nada
    if (loadedUrlRef.current === defaultUrl && geomRef.current && pointsRef.current) return;

    const t = window.setTimeout(() => {
      loadPlyFromUrl(defaultUrl).catch(() => {});
    }, 50);

    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [defaultUrl]);

  useImperativeHandle(
    ref,
    () => ({
      setColorMode: (m) => {
        setColorModeState(m);
        applyColorMode(m);
      },
      setToolMode: (m) => setToolMode(m),
      takeScreenshot,
      clearMeasurements,
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [colorMode, toolMode]
  );

  return (
    <div className={`relative ${className || ""}`}>
      {/* Overlay: status + upload */}
      <div className="absolute left-3 top-3 z-10 flex flex-wrap items-center gap-2">
        <div className="rounded-xl bg-white/90 px-3 py-2 text-xs font-semibold text-slate-700 shadow">
          {status}
        </div>

        <label className="cursor-pointer rounded-xl bg-[#0b2a6f] px-4 py-2 text-xs font-semibold text-white shadow hover:opacity-95">
          Cargar archivo
          <input
            type="file"
            className="hidden"
            accept=".ply"
            onChange={async (e) => {
              const f = e.target.files?.[0];
              if (!f) return;
              await loadPlyFromFile(f);
              e.currentTarget.value = "";
            }}
          />
        </label>
      </div>

      {/* Canvas mount */}
      <div ref={mountRef} className="h-full w-full" />
    </div>
  );
});
