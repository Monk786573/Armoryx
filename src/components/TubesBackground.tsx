import { useEffect, useRef } from "react";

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

/** Tube palettes per theme: grays plus an occasional red accent. */
const TUBE_SETS: Record<"dark" | "light", string[][]> = {
  dark: [
    ["#ffffff", "#b8bcc4", "#84888f"],
    ["#f5f5f5", "#e11d2e", "#9aa0aa"],
    ["#d7dade", "#ffffff", "#6b6f76"],
    ["#e11d2e", "#c8ccd2", "#ffffff"],
  ],
  light: [
    ["#5a5e66", "#3a3d44", "#84888f"],
    ["#6b6f76", "#e11d2e", "#3a3d44"],
    ["#2b2d33", "#5a5e66", "#9aa0aa"],
  ],
};

const LIGHT_SETS: Record<"dark" | "light", string[][]> = {
  dark: [
    ["#ffffff", "#e11d2e", "#c8ccd2", "#84888f"],
    ["#e11d2e", "#ffffff", "#b8bcc4", "#6b6f76"],
    ["#ffffff", "#9aa0aa", "#e11d2e", "#d7dade"],
  ],
  light: [
    ["#5a5e66", "#e11d2e", "#3a3d44", "#84888f"],
    ["#e11d2e", "#5a5e66", "#9aa0aa", "#2b2d33"],
  ],
};

const INITIAL = {
  dark: {
    tubes: ["#ffffff", "#b8bcc4", "#84888f"],
    lights: ["#ffffff", "#e11d2e", "#c8ccd2", "#84888f"],
  },
  light: {
    tubes: ["#5a5e66", "#3a3d44", "#84888f"],
    lights: ["#5a5e66", "#e11d2e", "#3a3d44", "#84888f"],
  },
} as const;

const pick = <T,>(arr: T[]): T => arr[Math.random() * arr.length | 0];

/** Fixed, full-viewport neon-tube 3D background (threejs-components tubes1). */
type Theme = "dark" | "light";

export default function TubesBackground({ theme }: { theme: Theme }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const appRef = useRef<TubesApp | null>(null);
  const themeRef = useRef<Theme>(theme);

  useEffect(() => {
    let cancelled = false;
    const canvas = canvasRef.current;
    if (!canvas) return;

    const init = async () => {
      try {
        const module = await import(/* @vite-ignore */ LIB_URL);
        if (cancelled) return;
        const TubesCursor = (module as { default: TubesCursorFn }).default;
        const start = INITIAL[theme];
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
        perfApp.minPixelRatio = 1;
        // 1x looks nearly identical here and costs a fraction of the GPU time
        // of the library's default 2x on retina/mobile screens.
        perfApp.maxPixelRatio = window.innerWidth < 768 ? 0.85 : 1.25;
        window.dispatchEvent(new Event("resize"));
        appRef.current = app;
      } catch (err) {
        console.error("Failed to load TubesCursor:", err);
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
    window.addEventListener(
      "scroll",
      () => {
        if (!scrollLoopRunning) {
          scrollLoopRunning = true;
          settledFrames = 0;
          lastScrollY = window.scrollY;
          scrollRaf = requestAnimationFrame(scrollFollow);
        }
      },
      { passive: true },
    );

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
      removeTouchListeners?.();
      cancelAnimationFrame(raf);
      cancelAnimationFrame(scrollRaf);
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
    <div className="pointer-events-none fixed inset-0 z-0 bg-bg">
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="absolute inset-0 block h-full w-full"
        style={{ touchAction: "none" }}
      />
    </div>
  );
}
