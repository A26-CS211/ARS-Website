import { useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowUp, RotateCcw, RotateCw } from "lucide-react";

const SUPPORTED_EXTENSIONS = new Set(["stl", "3mf"]);

function getExtension(file) {
  return file?.name.split(".").pop()?.toLowerCase();
}

export default function ModelPreview({ file }) {
  const containerRef = useRef(null);
  const modelRef = useRef(null);
  const renderRef = useRef(null);
  const [status, setStatus] = useState(file ? "loading" : "empty");
  const [error, setError] = useState("");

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
      const [THREE, { OrbitControls }, { STLLoader }, { ThreeMFLoader }] = await Promise.all([
        import("three"),
        import("three/examples/jsm/controls/OrbitControls.js"),
        import("three/examples/jsm/loaders/STLLoader.js"),
        import("three/examples/jsm/loaders/3MFLoader.js"),
      ]);

      if (disposed) return;

      const scene = new THREE.Scene();
      scene.background = new THREE.Color(0x0b1728);
      const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 1000);
      camera.position.set(2.8, 3.8, 4.2);
      const renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: "low-power" });
      renderer.setPixelRatio(1);
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      container.replaceChildren(renderer.domElement);

      const controls = new OrbitControls(camera, renderer.domElement);
      controls.enableDamping = false;
      controls.minDistance = 0.5;
      controls.maxDistance = 20;

      scene.add(new THREE.HemisphereLight(0xdbeafe, 0x172033, 2.2));
      const grid = new THREE.GridHelper(4, 8, 0x4b78b0, 0x29415f);
      grid.position.y = -1;
      scene.add(grid);
      const keyLight = new THREE.DirectionalLight(0xffffff, 2.5);
      keyLight.position.set(4, 6, 5);
      scene.add(keyLight);

      const material = new THREE.MeshStandardMaterial({
        color: 0x60a5fa,
        metalness: 0.08,
        roughness: 0.68,
      });
      const loader = extension === "stl" ? new STLLoader() : new ThreeMFLoader();
      const objectUrl = URL.createObjectURL(file);
      let frame;
      const render = () => {
        frame = null;
        renderer.render(scene, camera);
      };
      const requestRender = () => {
        if (!frame) frame = requestAnimationFrame(render);
      };
      controls.addEventListener("change", requestRender);

      const handleLoaded = (loaded) => {
        if (disposed) return;
        const model = extension === "stl" ? new THREE.Mesh(loaded, material) : loaded;
        if (extension !== "stl") {
          model.traverse((child) => {
            if (child.isMesh) child.material = material;
          });
        }
        const box = new THREE.Box3().setFromObject(model);
        const size = box.getSize(new THREE.Vector3());
        const center = box.getCenter(new THREE.Vector3());
        const scale = 2 / (Math.max(size.x, size.y, size.z) || 1);
        model.scale.multiplyScalar(scale);
        model.position.sub(center.multiplyScalar(scale));
        scene.add(model);
        modelRef.current = model;
        renderRef.current = requestRender;
        controls.target.set(0, 0, 0);
        camera.lookAt(controls.target);
        controls.update();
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
        const width = container.clientWidth || 600;
        const height = container.clientHeight || width * 0.75;
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
        renderer.setSize(width, height, false);
        requestRender();
      };
      resize();
      const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(resize);
      observer?.observe(container);
      cleanup = () => {
        cancelAnimationFrame(frame);
        observer?.disconnect();
        controls.removeEventListener("change", requestRender);
        controls.dispose();
        modelRef.current = null;
        renderRef.current = null;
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

  const rotateModel = (axis, direction) => {
    if (!modelRef.current) return;
    modelRef.current.rotation[axis] += direction * (Math.PI / 2);
    renderRef.current?.();
  };

  const moveModel = (axis, direction) => {
    if (!modelRef.current) return;
    modelRef.current.position[axis] += direction * 0.25;
    renderRef.current?.();
  };

  return (
    <div className="mx-auto mt-6 w-96 shrink-0">
      <div className="h-96 w-96 overflow-hidden rounded-xl border border-slate-200 bg-slate-950">
        <div ref={containerRef} className="h-96 w-96" aria-label="Preview model 3D" />
      </div>
      {status === "empty" && (
        <p className="px-4 py-3 text-center text-xs text-slate-400">
          Preview model akan tampil di sini.
        </p>
      )}
      {status === "loading" && (
        <p className="px-4 py-3 text-center text-xs text-slate-500">Memuat preview model...</p>
      )}
      {status === "error" && <p className="px-4 py-3 text-center text-xs text-red-600">{error}</p>}
      <div className="flex items-center justify-center gap-2 px-4 pt-3">
        <button
          type="button"
          onClick={() => rotateModel("y", -1)}
          aria-label="Putar kiri"
          disabled={status !== "ready"}
          className="inline-flex items-center gap-1 rounded-md border border-slate-300 px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <RotateCcw size={14} />
          Kiri
        </button>
        <button
          type="button"
          onClick={() => rotateModel("y", 1)}
          aria-label="Putar kanan"
          disabled={status !== "ready"}
          className="inline-flex items-center gap-1 rounded-md border border-slate-300 px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <RotateCw size={14} />
          Kanan
        </button>
        <button
          type="button"
          onClick={() => rotateModel("x", -1)}
          aria-label="Putar atas"
          disabled={status !== "ready"}
          className="inline-flex items-center gap-1 rounded-md border border-slate-300 px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <ArrowUp size={14} />
          Atas
        </button>
        <button
          type="button"
          onClick={() => rotateModel("x", 1)}
          aria-label="Putar bawah"
          disabled={status !== "ready"}
          className="inline-flex items-center gap-1 rounded-md border border-slate-300 px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <ArrowDown size={14} />
          Bawah
        </button>
      </div>
      <div className="mt-2 grid grid-cols-3 gap-2 px-4">
        {[
          ["x", -1, "Geser X negatif", "X−"],
          ["x", 1, "Geser X positif", "X+"],
          ["y", -1, "Geser Y negatif", "Y−"],
          ["y", 1, "Geser Y positif", "Y+"],
          ["z", -1, "Geser Z negatif", "Z−"],
          ["z", 1, "Geser Z positif", "Z+"],
        ].map(([axis, direction, label, text]) => (
          <button
            key={label}
            type="button"
            onClick={() => moveModel(axis, direction)}
            aria-label={label}
            disabled={status !== "ready"}
            className="rounded-md border border-slate-300 px-2 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {text}
          </button>
        ))}
      </div>
      {status === "ready" && (
        <>
          <p className="px-4 py-3 text-center text-xs text-slate-400">
            Drag untuk memutar · scroll untuk zoom
          </p>
        </>
      )}
    </div>
  );
}
