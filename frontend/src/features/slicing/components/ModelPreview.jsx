import { useEffect, useRef, useState } from "react";
import { ArrowUp, Move, Rotate3d } from "lucide-react";

const SUPPORTED_EXTENSIONS = new Set(["stl", "3mf"]);

// Preview material swatches — brand palette plus common filament colours and
// neutral engineering greys.
const PREVIEW_COLORS = [
  { name: "Biru", hex: "#60a5fa" },
  { name: "Kobalt", hex: "#0e71b8" },
  { name: "Cyan", hex: "#1ea6e0" },
  { name: "Teal", hex: "#14b8a6" },
  { name: "Hijau", hex: "#16a34a" },
  { name: "Amber", hex: "#f7b724" },
  { name: "Kuning", hex: "#facc15" },
  { name: "Jingga", hex: "#ea580c" },
  { name: "Merah", hex: "#dc2626" },
  { name: "Magenta", hex: "#db2777" },
  { name: "Ungu", hex: "#7c3aed" },
  { name: "Abu-abu", hex: "#9aa7ba" },
  { name: "Perak", hex: "#cbd5e1" },
  { name: "Putih", hex: "#eef2f7" },
  { name: "Hitam", hex: "#1f2937" },
];

function getExtension(file) {
  return file?.name.split(".").pop()?.toLowerCase();
}

export default function ModelPreview({ file }) {
  const containerRef = useRef(null);
  const modelRef = useRef(null);
  const renderRef = useRef(null);
  const materialRef = useRef(null);
  const previewColorRef = useRef(PREVIEW_COLORS[0].hex);
  const transformRef = useRef(null);
  const helperRef = useRef(null);
  const transformModeRef = useRef("translate");
  const innerModelRef = useRef(null);
  const seatRef = useRef(null);
  const uprightRef = useRef(true);
  const applySceneThemeRef = useRef(null);
  const [upright, setUpright] = useState(true);

  // The canvas reads the theme from <html data-theme>; watch it so the 3D
  // viewport follows a light/dark switch without reloading the model.
  useEffect(() => {
    const observer = new MutationObserver(() => applySceneThemeRef.current?.());
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });
    return () => observer.disconnect();
  }, []);

  // Z-up → Y-up correction; most CAD exports are Z-up and otherwise lie flat.
  // Re-seat so the model still rests on the base after re-orienting.
  useEffect(() => {
    uprightRef.current = upright;
    if (modelRef.current) {
      // Preserve the user's manual transforms: re-seat only if they haven't
      // moved the part off its resting pose.
      modelRef.current.position.set(0, 0, 0);
      modelRef.current.rotation.set(0, 0, 0);
      modelRef.current.scale.setScalar(1);
      seatRef.current?.();
      renderRef.current?.();
    }
  }, [upright]);
  const [status, setStatus] = useState(file ? "loading" : "empty");
  const [error, setError] = useState("");
  const [previewColor, setPreviewColor] = useState(PREVIEW_COLORS[0].hex);
  const [transformMode, setTransformMode] = useState("translate");

  // The gizmo stays attached (like the three.js examples); the toggle only
  // swaps translate/rotate handles.
  useEffect(() => {
    transformModeRef.current = transformMode;
    transformRef.current?.setMode(transformMode);
  }, [transformMode]);

  // Recolor the live material without rebuilding the scene.
  useEffect(() => {
    previewColorRef.current = previewColor;
    if (materialRef.current) {
      materialRef.current.color.set(previewColor);
      renderRef.current?.();
    }
  }, [previewColor]);

  useEffect(() => {
    if (!file) {
      setStatus("empty");
      setError("");
      return undefined;
    }

    const extension = getExtension(file);
    if (!SUPPORTED_EXTENSIONS.has(extension)) {
      setStatus("error");
      setError("Format file belum didukung. Gunakan file .STL atau .3MF.");
      return undefined;
    }

    const container = containerRef.current;
    if (!container) return undefined;

    let disposed = false;
    let cleanup = () => {};

    async function loadPreview() {
      const [
        THREE,
        { OrbitControls },
        { TransformControls },
        { STLLoader },
        { ThreeMFLoader },
        { RoomEnvironment },
      ] = await Promise.all([
        import("three"),
        import("three/examples/jsm/controls/OrbitControls.js"),
        import("three/examples/jsm/controls/TransformControls.js"),
        import("three/examples/jsm/loaders/STLLoader.js"),
        import("three/examples/jsm/loaders/3MFLoader.js"),
        import("three/examples/jsm/environments/RoomEnvironment.js"),
      ]);

      if (disposed) return;

      let renderer;
      try {
        renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: "low-power" });
      } catch {
        // No WebGL context available (e.g. headless test environment) — show the
        // fallback state instead of letting an unhandled rejection escape.
        if (!disposed) {
          setStatus("error");
          setError("Pratinjau 3D tidak tersedia di lingkungan ini.");
        }
        return;
      }
      const scene = new THREE.Scene();
      scene.background = new THREE.Color(0x0b1728);
      const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 1000);
      camera.position.set(2.8, 3.8, 4.2);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      // Keep the canvas from ever influencing layout: without an explicit CSS
      // size the canvas reports its attribute size, which feeds back into
      // ResizeObserver and grows the box indefinitely.
      renderer.domElement.style.display = "block";
      renderer.domElement.style.width = "100%";
      renderer.domElement.style.height = "100%";
      container.replaceChildren(renderer.domElement);

      const controls = new OrbitControls(camera, renderer.domElement);
      controls.enableDamping = true;
      controls.dampingFactor = 0.08;
      controls.minDistance = 0.5;
      controls.maxDistance = 20;

      // Gizmo attached at all times (three.js example style); world-space
      // handles, slightly smaller than default. Orbit pauses during drags.
      const gizmo = new TransformControls(camera, renderer.domElement);
      gizmo.setSize(0.75);
      gizmo.setMode(transformModeRef.current);
      gizmo.space = "world";
      gizmo.addEventListener("mouseDown", () => {
        controls.enabled = false;
      });
      gizmo.addEventListener("mouseUp", () => {
        controls.enabled = true;
      });
      const helper = gizmo.getHelper();
      helperRef.current = helper;
      // Draw the gizmo on top of the model so the handles never hide behind it.
      helper.traverse((node) => {
        if (node.material) {
          node.material.depthTest = false;
          node.material.transparent = true;
        }
        node.renderOrder = 999;
      });
      scene.add(helper);
      transformRef.current = gizmo;

      const hemi = new THREE.HemisphereLight(0xdbeafe, 0x172033, 2.2);
      scene.add(hemi);
      // The grid is the print bed — models are seated directly on y = 0.
      // GridHelper bakes its colours into vertex colours, so switching themes
      // means rebuilding it rather than tinting it.
      const makeBed = (isDark) => {
        const next = new THREE.GridHelper(
          4,
          8,
          isDark ? 0x4b78b0 : 0x7fa8d4,
          isDark ? 0x29415f : 0xc2cddd,
        );
        next.position.y = 0;
        return next;
      };
      let bed = makeBed(document.documentElement.getAttribute("data-theme") === "dark");
      scene.add(bed);

      // Re-tint the viewport whenever the app theme changes.
      const applySceneTheme = () => {
        const isDark = document.documentElement.getAttribute("data-theme") === "dark";
        scene.background.set(isDark ? 0x0b1728 : 0xe8edf4);
        hemi.color.set(isDark ? 0xdbeafe : 0xffffff);
        hemi.groundColor.set(isDark ? 0x172033 : 0x8d99ad);
        scene.remove(bed);
        bed.geometry.dispose();
        bed.material.dispose();
        bed = makeBed(isDark);
        scene.add(bed);
      };
      applySceneThemeRef.current = applySceneTheme;
      applySceneTheme();
      const keyLight = new THREE.DirectionalLight(0xffffff, 2.5);
      keyLight.position.set(4, 6, 5);
      scene.add(keyLight);

      // Env map for soft studio reflections, matching the example look.
      const pmrem = new THREE.PMREMGenerator(renderer);
      pmrem.compileCubemapShader();
      const envScene = new RoomEnvironment();
      const envMap = pmrem.fromScene(envScene, 0.04).texture;
      scene.environment = envMap;
      pmrem.dispose();

      const material = new THREE.MeshStandardMaterial({
        color: previewColorRef.current,
        metalness: 0.25,
        roughness: 0.5,
      });
      materialRef.current = material;
      const loader = extension === "stl" ? new STLLoader() : new ThreeMFLoader();
      const objectUrl = URL.createObjectURL(file);
      // Continuous loop (like the examples) so damped orbiting and gizmo
      // hover/drag feel fluid; renders on the native frame rate but the
      // scene is tiny.
      renderer.setAnimationLoop(() => {
        controls.update();
        renderer.render(scene, camera);
      });
      const requestRender = () => {};

      const handleLoaded = (loaded) => {
        if (disposed) return;
        const model = extension === "stl" ? new THREE.Mesh(loaded, material) : loaded;
        if (extension !== "stl") {
          model.traverse((child) => {
            if (child.isMesh) child.material = material;
          });
        }

        // Wrapper carries the user's gizmo transforms; the inner model holds
        // the orientation fix and is seated so it rests on the base plane.
        const wrapper = new THREE.Group();
        wrapper.add(model);
        scene.add(wrapper);

        const seat = ({ reframe = false } = {}) => {
          // Reset EVERYTHING first — including the wrapper — so measuring is
          // always relative to the wrapper origin. Box3.setFromObject returns
          // world space, so a stale wrapper offset would compound each call.
          wrapper.position.set(0, 0, 0);
          model.scale.setScalar(1);
          model.position.set(0, 0, 0);
          model.rotation.set(0, 0, 0);
          if (uprightRef.current) model.rotation.x = -Math.PI / 2;
          wrapper.updateMatrixWorld(true);

          const rawBox = new THREE.Box3().setFromObject(model);
          const rawSize = rawBox.getSize(new THREE.Vector3());
          const maxDim = Math.max(rawSize.x, rawSize.y, rawSize.z) || 1;
          model.scale.setScalar(2 / maxDim);
          wrapper.updateMatrixWorld(true);

          // Measure again after rotating + scaling, then centre the mesh on
          // the wrapper origin and lift the wrapper so it sits on y = 0.
          const box = new THREE.Box3().setFromObject(model);
          const center = box.getCenter(new THREE.Vector3());
          const height = box.max.y - box.min.y;
          model.position.set(-center.x, -center.y, -center.z);
          wrapper.position.set(0, height / 2, 0);
          wrapper.updateMatrixWorld(true);

          // Only re-frame the camera on the initial load; re-seating must not
          // yank the view the user has already orbited to.
          if (reframe) {
            controls.target.set(0, height / 2, 0);
            camera.position.set(2.8, height / 2 + 2.4, 4.2);
            camera.lookAt(controls.target);
            controls.update();
          }
          return height;
        };

        seat({ reframe: true });
        seatRef.current = seat;
        modelRef.current = wrapper;
        innerModelRef.current = model;
        renderRef.current = requestRender;
        gizmo.attach(wrapper);
        requestRender();
        setStatus("ready");
      };
      loader.load(objectUrl, handleLoaded, undefined, () => {
        if (!disposed) {
          setStatus("error");
          setError("Model tidak dapat dibaca. Pastikan file STL atau 3MF valid.");
        }
      });

      const resize = () => {
        const width = Math.max(1, Math.floor(container.clientWidth || 720));
        const height = Math.max(1, Math.floor(container.clientHeight || 520));
        if (width === lastWidth && height === lastHeight) return;
        lastWidth = width;
        lastHeight = height;
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
        renderer.setSize(width, height, false);
        requestRender();
      };
      let lastWidth = 0;
      let lastHeight = 0;
      resize();
      const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(resize);
      observer?.observe(container);
      cleanup = () => {
        observer?.disconnect();
        renderer.setAnimationLoop(null);
        gizmo.detach();
        gizmo.dispose();
        controls.dispose();
        envMap.dispose();
        bed.geometry.dispose();
        bed.material.dispose();
        applySceneThemeRef.current = null;
        modelRef.current = null;
        innerModelRef.current = null;
        seatRef.current = null;
        renderRef.current = null;
        materialRef.current = null;
        transformRef.current = null;
        helperRef.current = null;
        scene.traverse((object) => {
          if (object.isMesh) {
            object.geometry?.dispose();
            if (object.material !== material) object.material?.dispose();
          }
        });
        material.dispose();
        renderer.dispose();
        renderer.domElement.remove();
        URL.revokeObjectURL(objectUrl);
      };
    }

    setStatus("loading");
    setError("");
    loadPreview();
    return () => {
      disposed = true;
      cleanup();
    };
  }, [file]);

  return (
    <div className="mt-6">
      <div className="h-[520px] w-[720px] max-w-full overflow-hidden rounded-[2px] border border-slate-200 bg-white">
        <div ref={containerRef} className="h-full w-full" aria-label="Preview model 3D" />
      </div>
      <div className="mt-3 flex items-start justify-between gap-3">
        <span className="shrink-0 pt-1.5 font-mono text-[10px] tracking-wide text-slate-500">
          Warna preview
        </span>
        <div className="flex flex-wrap justify-end gap-1.5">
          {PREVIEW_COLORS.map(({ name, hex }) => (
            <button
              key={hex}
              type="button"
              onClick={() => setPreviewColor(hex)}
              aria-label={`Warna ${name}`}
              title={name}
              className={`h-5 w-5 rounded-sm border transition-transform hover:scale-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
                previewColor === hex
                  ? "border-blue-600 ring-1 ring-blue-600"
                  : "border-slate-300"
              }`}
              style={{ backgroundColor: hex }}
            />
          ))}
        </div>
      </div>
      {status === "empty" && (
        <p className="py-2 text-center text-xs text-slate-400">
          Preview model akan tampil di sini.
        </p>
      )}
      {status === "loading" && (
        <p className="py-2 text-center text-xs text-slate-500">Memuat preview model...</p>
      )}
      {status === "error" && <p className="py-2 text-center text-xs text-red-600">{error}</p>}
      <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
        <span className="font-mono text-[10px] tracking-wide text-slate-500">Gizmo</span>
        <div className="flex items-center gap-1" role="group" aria-label="Mode gizmo model">
          {[
            { mode: "translate", label: "Pindah", hint: "Gizmo geser model", Icon: Move },
            { mode: "rotate", label: "Putar", hint: "Gizmo putar model", Icon: Rotate3d },
          ].map(({ mode, label, hint, Icon }) => (
            <button
              key={mode}
              type="button"
              onClick={() => setTransformMode(mode)}
              aria-pressed={transformMode === mode}
              title={hint}
              disabled={status !== "ready"}
              className={`inline-flex items-center gap-1 rounded-[2px] border px-2 py-1 font-mono text-[10px] transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
                transformMode === mode
                  ? "border-blue-300 bg-blue-50/60 text-blue-700"
                  : "border-slate-200 bg-white text-slate-500 hover:bg-slate-100"
              }`}
            >
              <Icon size={12} />
              {label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setUpright((value) => !value)}
            aria-pressed={upright}
            title="Koreksi orientasi Z-up → Y-up"
            disabled={status !== "ready"}
            className={`inline-flex items-center gap-1 rounded-[2px] border px-2 py-1 font-mono text-[10px] transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
              upright
                ? "border-blue-300 bg-blue-50/60 text-blue-700"
                : "border-slate-200 bg-white text-slate-500 hover:bg-slate-100"
            }`}
          >
            <ArrowUp size={12} />
            Tegak
          </button>
        </div>
      </div>
      {status === "ready" && (
        <p className="py-2 text-center text-xs text-slate-400">
          {transformMode === "translate"
            ? "Seret panah untuk menggeser · ring luar untuk orbit · scroll untuk zoom"
            : "Seret ring gizmo untuk memutar model · scroll untuk zoom"}
        </p>
      )}
    </div>
  );
}
