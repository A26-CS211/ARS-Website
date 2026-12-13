import { useEffect, useRef } from "react";
import { useTheme } from "../../contexts/ThemeContext.jsx";
import { COLORS } from "./palette.js";

/*
  HeroScene — the site's one ambient 3D moment.
  Two wireframe gears (from the ARS logo) mesh slowly behind the hero content,
  like the drivetrain of the print fleet. Decorative only: pointer-events are
  off, the loop pauses when the hero scrolls out of view, and users who prefer
  reduced motion get a single static frame. If WebGL is unavailable the
  component renders nothing and the hero falls back to its CSS texture.

  Performance notes:
  - The scene is created once; a theme switch only recolors the materials,
    it never rebuilds the renderer or the geometry.
  - Rendering is capped at ~30 fps (the gears turn at 0.12 rad/s, so 60 fps
    buys nothing), at a pixel ratio of at most 1.5, without MSAA — wireframe
    lines don't benefit from it.
*/

// Light mode sits on pure white (--surface: #ffffff), so the same wire opacity
// that reads clearly on the dark navy field reads almost invisible. The light
// palette therefore carries a higher opacity and a deeper cobalt than dark mode.

const FRAME_INTERVAL = 1000 / 30; // fps cap
const DRIVE_SPEED = 0.12; // rad/s — slow, machine-like

function makeGearGeometry(THREE, teeth, moduleSize, thickness, boreRadius) {
  const pitchRadius = (teeth * moduleSize) / 2;
  const outerRadius = pitchRadius + moduleSize * 0.8;
  const rootRadius = pitchRadius - moduleSize * 0.9;
  const shape = new THREE.Shape();
  const steps = teeth * 4;
  for (let i = 0; i < steps; i += 1) {
    const angle = (i / steps) * Math.PI * 2;
    // Two points on the tip, two on the root per tooth → flat-topped gear teeth.
    const phase = i % 4;
    const radius = phase === 1 || phase === 2 ? outerRadius : rootRadius;
    const x = Math.cos(angle) * radius;
    const y = Math.sin(angle) * radius;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();
  const bore = new THREE.Path();
  bore.absarc(0, 0, boreRadius, 0, Math.PI * 2, true);
  shape.holes.push(bore);
  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: thickness,
    bevelEnabled: false,
    curveSegments: 6,
  });
  geometry.translate(0, 0, -thickness / 2);
  return geometry;
}

export default function HeroScene({ className = "" }) {
  const containerRef = useRef(null);
  const sceneRef = useRef(null); // live handles for the theme effect
  const themeRef = useRef(null); // latest theme, read by the async init
  const { theme } = useTheme();

  // Create the renderer and scene once, on mount.
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return undefined;

    let disposed = false;
    let cleanup = () => {};

    async function init() {
      const THREE = await import("three");
      if (disposed) return;

      let renderer;
      try {
        renderer = new THREE.WebGLRenderer({ antialias: false, alpha: true, powerPreference: "low-power" });
      } catch {
        return; // No WebGL (headless/tests): hero keeps its CSS texture only.
      }

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
      camera.position.set(0, 1.1, 7.2);
      camera.lookAt(0, 0, 0);

      renderer.setClearColor(0x000000, 0);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
      container.replaceChildren(renderer.domElement);

      const gearMaterial = new THREE.MeshBasicMaterial({ wireframe: true, transparent: true });

      // Drive gear (large, right side) meshes with a smaller pinion — 2:1 ratio.
      const moduleSize = 0.16;
      const drive = new THREE.Mesh(makeGearGeometry(THREE, 28, moduleSize, 0.42, 0.9), gearMaterial);
      const pinion = new THREE.Mesh(makeGearGeometry(THREE, 14, moduleSize, 0.42, 0.45), gearMaterial);
      const meshDistance = ((28 + 14) * moduleSize) / 2;
      drive.position.set(1.7, -0.1, 0);
      pinion.position.set(drive.position.x - meshDistance, drive.position.y, 0);
      // Offset pinion rotation so teeth interlock.
      pinion.rotation.z = Math.PI / 14;

      const gearGroup = new THREE.Group();
      gearGroup.add(drive, pinion);
      gearGroup.rotation.x = -0.42; // tilt back like machinery on a bench
      scene.add(gearGroup);

      // Print-bed grid beneath the gears.
      const grid = new THREE.GridHelper(14, 22);
      grid.material.transparent = true;
      grid.position.y = -2.1;
      scene.add(grid);

      const applyTheme = (themeName) => {
        const palette = COLORS[themeName] ?? COLORS.light;
        gearMaterial.color.setHex(palette.wire);
        gearMaterial.opacity = palette.opacity;
        grid.material.color.setHex(palette.grid);
        grid.material.opacity = palette.gridOpacity;
      };

      const prefersReducedMotion =
        typeof window.matchMedia === "function" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      let frame = null;
      let inView = true;
      let lastTime = 0;

      const renderFrame = (deltaSeconds) => {
        drive.rotation.z -= DRIVE_SPEED * deltaSeconds;
        pinion.rotation.z += DRIVE_SPEED * 2 * deltaSeconds;
        renderer.render(scene, camera);
      };
      const tick = (now) => {
        frame = null;
        const delta = Math.min((now - lastTime) / 1000, 0.25);
        lastTime = now;
        renderFrame(delta);
        if (!disposed && inView) {
          // Throttle to ~30 fps via a chained timeout + rAF.
          frame = window.setTimeout(() => {
            frame = requestAnimationFrame(tick);
          }, FRAME_INTERVAL);
        }
      };
      const start = () => {
        if (!frame && !disposed) {
          lastTime = performance.now();
          frame = requestAnimationFrame(tick);
        }
      };
      const stop = () => {
        if (frame) {
          cancelAnimationFrame(frame);
          clearTimeout(frame);
        }
        frame = null;
      };

      const resize = () => {
        const width = container.clientWidth || 800;
        const height = container.clientHeight || 400;
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
        renderer.setSize(width, height, false);
        if (prefersReducedMotion) renderer.render(scene, camera);
      };
      resize();
      const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(resize);
      observer?.observe(container);

      let visibilityObserver = null;
      if (typeof IntersectionObserver !== "undefined" && !prefersReducedMotion) {
        visibilityObserver = new IntersectionObserver(
          ([entry]) => {
            inView = entry.isIntersecting;
            if (inView) start();
            else stop();
          },
          { threshold: 0 },
        );
        visibilityObserver.observe(container);
      }

      sceneRef.current = { applyTheme, renderStatic: () => renderer.render(scene, camera) };
      applyTheme(themeRef.current);

      if (prefersReducedMotion) {
        renderer.render(scene, camera); // one static frame, posed
      } else {
        start();
      }

      cleanup = () => {
        stop();
        observer?.disconnect();
        visibilityObserver?.disconnect();
        scene.traverse((object) => {
          if (object.isMesh) object.geometry?.dispose();
        });
        grid.geometry?.dispose();
        grid.material?.dispose();
        gearMaterial.dispose();
        renderer.dispose();
        renderer.domElement.remove();
        sceneRef.current = null;
      };
    }

    init();
    return () => {
      disposed = true;
      cleanup();
    };
  }, []);

  // Theme switch: recolor materials in place — no renderer rebuild.
  useEffect(() => {
    themeRef.current = theme;
    sceneRef.current?.applyTheme(theme);
  }, [theme]);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}
    />
  );
}
