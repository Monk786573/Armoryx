import { useEffect, useRef, useState } from "react";

type TubesApp = {
  tubes?: {
    setColors?: (colors: string[]) => void;
    setLightsColors?: (colors: string[]) => void;
  };
  dispose?: () => void;
  destroy?: () => void;
};

type TubesCursorFn = (
  canvas: HTMLCanvasElement,
  options: Record<string, unknown>,
) => TubesApp;

const LIB_URL =
  "https://cdn.jsdelivr.net/npm/threejs-components@0.0.19/build/cursors/tubes1.min.js";

/** Tube palettes are restricted to the ArmoryX palette. */
const TUBE_SETS: Record<"dark" | "light", string[][]> = {
  dark: [
    ["#00D4FF", "#176BFF", "#35F2C2"],
    ["#F3F7FF", "#00D4FF", "#176BFF"],
    ["#35F2C2", "#00D4FF", "#94A3B8"],
    ["#176BFF", "#35F2C2", "#F3F7FF"],
  ],
  light: [
    ["#00D4FF", "#176BFF", "#35F2C2"],
    ["#F3F7FF", "#00D4FF", "#176BFF"],
    ["#35F2C2", "#00D4FF", "#94A3B8"],
  ],
};

const LIGHT_SETS: Record<"dark" | "light", string[][]> = {
  dark: [
    ["#F3F7FF", "#00D4FF", "#176BFF", "#35F2C2"],
    ["#00D4FF", "#F3F7FF", "#94A3B8", "#176BFF"],
    ["#35F2C2", "#94A3B8", "#00D4FF", "#176BFF"],
  ],
  light: [
    ["#F3F7FF", "#00D4FF", "#176BFF", "#35F2C2"],
    ["#35F2C2", "#F3F7FF", "#94A3B8", "#00D4FF"],
  ],
};

const INITIAL = {
  dark: {
    tubes: ["#00D4FF", "#176BFF", "#35F2C2"],
    lights: ["#F3F7FF", "#00D4FF", "#176BFF", "#35F2C2"],
  },
  light: {
    tubes: ["#00D4FF", "#176BFF", "#35F2C2"],
    lights: ["#F3F7FF", "#00D4FF", "#176BFF", "#35F2C2"],
  },
} as const;

const pick = <T,>(arr: T[]): T => arr[Math.random() * arr.length | 0];

/** Fixed, full-viewport neon-tube 3D background (threejs-components tubes1). */
type Theme = "dark" | "light";

export default function TubesBackground({ theme }: { theme: Theme }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const appRef = useRef<TubesApp | null>(null);
  const themeRef = useRef<Theme>(theme);
  const [fallback, setFallback] = useState(false);

  const webGLAvailable = () => {
    try {
      const probe = document.createElement("canvas");
      const context =
        probe.getContext("webgl2", { failIfMajorPerformanceCaveat: true }) ||
        probe.getContext("webgl", { failIfMajorPerformanceCaveat: true });
      if (!context) return false;
      context.getExtension("WEBGL_lose_context")?.loseContext();
      return true;
    } catch {
      return false;
    }
  };

  useEffect(() => {
    let cancelled = false;
    const canvas = canvasRef.current;
    if (!canvas) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion || !webGLAvailable()) {
      setFallback(true);
      return;
    }

    const onContextLost = (event: Event) => {
      event.preventDefault();
      const app = appRef.current;
      try {
        app?.dispose?.();
        app?.destroy?.();
      } catch {
        /* the library may not expose a full teardown */
      }
      appRef.current = null;
      setFallback(true);
    };
    const onContextCreationError = () => setFallback(true);
    canvas.addEventListener("webglcontextlost", onContextLost);
    canvas.addEventListener("webglcontextcreationerror", onContextCreationError);

    const init = async () => {
      try {
        const module = await import(/* @vite-ignore */ LIB_URL);
        if (cancelled) {
          return;
        }
        const TubesCursor = (module as { default: TubesCursorFn }).default;
        const start = INITIAL[themeRef.current];
        const app = TubesCursor(canvas, {
          bloom: {
            threshold: 0,
            strength: 0.9,
            radius: 0.35,
          },
          tubes: {
            colors: [...start.tubes],
            lights: {
              intensity: 160,
              colors: [...start.lights],
            },
          },
        });
        // The library caps its own pixel ratio at 2 which is very expensive
        // on retina displays; force 1x and re-apply sizing.
        const perfApp = app as TubesApp & {
          minPixelRatio?: number;
          maxPixelRatio?: number;
        };
        const lowPower =
          window.innerWidth < 768 ||
          (navigator.hardwareConcurrency > 0 && navigator.hardwareConcurrency <= 4);
        perfApp.minPixelRatio = lowPower ? 0.75 : 1;
        perfApp.maxPixelRatio = lowPower ? 0.85 : 1.25;
        window.dispatchEvent(new Event("resize"));
        appRef.current = app;
        setFallback(false);
      } catch (err) {
        console.warn("TubesCursor unavailable; using the CSS fallback.", err);
        if (!cancelled) setFallback(true);
      }
    };
    init();

    // Randomize on click, ignoring clicks on interactive elements so
    // nav links and buttons keep their normal behavior.
    const onClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (target?.closest("a, button, input, textarea, select, label")) return;
      const app = appRef.current;
      if (!app?.tubes) return;
      app.tubes.setColors?.(pick(TUBE_SETS[themeRef.current]));
      app.tubes.setLightsColors?.(pick(LIGHT_SETS[themeRef.current]));
    };
    window.addEventListener("click", onClick);

    // The tubes library only reacts to `pointermove` events. We layer extra
    // input sources on top: scroll-driven motion (all devices) and, on touch
    // screens, finger tracking plus an idle drift when untouched. A moving
    // real pointer always wins over the synthetic positions.
    let raf = 0;
    let scrollRaf = 0;
    let lastPointerMove = -Infinity;
    let removeTouchListeners: (() => void) | undefined;

    // Cap synthetic event dispatch at ~30fps; each event triggers library
    // raycasting and physics, so dispatching every frame is wasted work.
    let lastDispatch = 0;
    const dispatchMove = (clientX: number, clientY: number) => {
      const now = performance.now();
      if (now - lastDispatch < 33) return;
      lastDispatch = now;
      document.body.dispatchEvent(
        new PointerEvent("pointermove", { clientX, clientY, bubbles: true }),
      );
    };

    const isCoarsePointer = window.matchMedia("(pointer: coarse)").matches;
    const swayDominates = () => performance.now() - lastPointerMove > 150;

    // Real cursor moves win over scroll sway and pause idle drift.
    // isTrusted filters out the synthetic pointermove events we dispatch.
    const onRealPointerMove = (e: PointerEvent) => {
      if (e.isTrusted) lastPointerMove = performance.now();
    };
    window.addEventListener("pointermove", onRealPointerMove, { passive: true });

    // Scrolling (wheel, momentum, touch) drives the tube cluster down the
    // page with a gentle sway, until the position holds steady for a moment.
    let scrollLoopRunning = false;
    let lastScrollY = window.scrollY;
    let settledFrames = 0;
    const scrollFollow = () => {
      const y = window.scrollY;
      if (y !== lastScrollY) {
        if (swayDominates()) {
          const pageProgress = y / Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
          const t = performance.now() / 1000;
          const swayX = window.innerWidth / 2 + window.innerWidth * 0.18 * Math.sin(t * 1.7);
          const swayY = window.innerHeight * 0.85 - pageProgress * window.innerHeight * 0.7;
          dispatchMove(swayX, swayY);
        }
        lastScrollY = y;
        settledFrames = 0;
      } else if (++settledFrames > 30) {
        scrollLoopRunning = false;
        return; // scrolling settled; stop steering
      }
      scrollRaf = requestAnimationFrame(scrollFollow);
    };
    const onScroll = () => {
      if (!scrollLoopRunning) {
        scrollLoopRunning = true;
        settledFrames = 0;
        lastScrollY = window.scrollY;
        scrollRaf = requestAnimationFrame(scrollFollow);
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });

    let resizeTimer = 0;
    let dispatchingResize = false;
    const onResize = () => {
      if (dispatchingResize) return;
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        dispatchingResize = true;
        window.dispatchEvent(new Event("resize"));
        dispatchingResize = false;
      }, 100);
    };
    window.addEventListener("resize", onResize);
    window.addEventListener("orientationchange", onResize);

    if (isCoarsePointer) {
      const onTouchMove = (e: TouchEvent) => {
        const t = e.touches[0];
        if (!t) return;
        lastPointerMove = performance.now();
        dispatchMove(t.clientX, t.clientY);
      };
      window.addEventListener("touchmove", onTouchMove, { passive: true });
      removeTouchListeners = () => window.removeEventListener("touchmove", onTouchMove);

      // Idle drift keeps the scene alive when there is no cursor to follow.
      const started = performance.now();
      const idleDrift = () => {
        if (!scrollLoopRunning && swayDominates()) {
          const t = (performance.now() - started) / 1000;
          dispatchMove(
            window.innerWidth / 2 + window.innerWidth * 0.3 * Math.cos(t * 0.6),
            window.innerHeight / 2 + window.innerHeight * 0.25 * Math.sin(t * 0.83),
          );
        }
        raf = requestAnimationFrame(idleDrift);
      };
      raf = requestAnimationFrame(idleDrift);
    }

    return () => {
      cancelled = true;
      window.removeEventListener("click", onClick);
      window.removeEventListener("pointermove", onRealPointerMove);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("orientationchange", onResize);
      window.clearTimeout(resizeTimer);
      removeTouchListeners?.();
      cancelAnimationFrame(raf);
      cancelAnimationFrame(scrollRaf);
      canvas.removeEventListener("webglcontextlost", onContextLost);
      canvas.removeEventListener("webglcontextcreationerror", onContextCreationError);
      const app = appRef.current;
      try {
        app?.dispose?.();
        app?.destroy?.();
      } catch {
        /* library may not expose a full teardown */
      }
      appRef.current = null;
    };
  }, []);

  // Theme transitions recolor the scene in place rather than rebuilding it.
  useEffect(() => {
    themeRef.current = theme;
    const app = appRef.current;
    if (!app?.tubes) return;
    const start = INITIAL[theme];
    app.tubes.setColors?.([...start.tubes]);
    app.tubes.setLightsColors?.([...start.lights]);
  }, [theme]);

  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#050914]">
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className={`absolute inset-0 h-full w-full ${fallback ? "hidden" : "block"}`}
        style={{ touchAction: "none" }}
      />
      {fallback && (
        <div className="armoryx-css-fallback absolute inset-0" aria-hidden="true">
          <i className="armoryx-orb armoryx-orb-cyan" />
          <i className="armoryx-orb armoryx-orb-blue" />
          <i className="armoryx-orb armoryx-orb-green" />
        </div>
      )}
    </div>
  );
}
