import { useEffect, useRef, useState } from "react";

const LOG_MESSAGES = [
  "[    0.041] ARMORYX :: boot sequence initiated",
  "[    0.084] core       :: loading interface runtime",
  "[    0.126] graphics   :: preparing render context",
  "[    0.173] motion     :: animation scheduler ready",
  "[    0.219] routes     :: resolving application map",
  "[    0.264] security   :: loading trusted source index",
  "[    0.308] evidence   :: workspace engine standing by",
  "[    0.351] session    :: checking local application state",
  "[    0.397] layout     :: measuring viewport dimensions",
  "[    0.441] modules    :: linking visual components",
  "[    0.486] interface :: assembling primary experience",
  "[    0.532] system     :: finalizing startup sequence",
] ;

type BootAnimationProps = {
  onDone: () => void;
};

export default function BootAnimation({ onDone }: BootAnimationProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const phaseRef = useRef(0);
  const [phase, setPhase] = useState(0);
  const [appReady, setAppReady] = useState(document.readyState === "complete");
  const [fallback, setFallback] = useState(false);
  const [exiting, setExiting] = useState(false);
  const completionStarted = useRef(false);
  const doneTimer = useRef<number | undefined>(undefined);

  useEffect(() => {
    const update = () => {
      if (document.readyState === "complete") setAppReady(true);
    };
    update();
    document.addEventListener("readystatechange", update);
    window.addEventListener("load", update);
    const fallbackTimer = window.setTimeout(() => {
      setFallback(true);
      setAppReady(true);
    }, 8000);
    return () => {
      document.removeEventListener("readystatechange", update);
      window.removeEventListener("load", update);
      window.clearTimeout(fallbackTimer);
    };
  }, []);

  useEffect(() => {
    return () => {
      if (doneTimer.current !== undefined) window.clearTimeout(doneTimer.current);
    };
  }, []);

  useEffect(() => {
    if (completionStarted.current) return;
    if (!fallback && !appReady) return;
    if (phase < 0.76) return;
    completionStarted.current = true;
    setExiting(true);
    doneTimer.current = window.setTimeout(onDone, 600);
  }, [appReady, fallback, onDone, phase]);

  useEffect(() => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const duration = reducedMotion ? 2 : 14.5;
    const startedAt = performance.now();
    let frame = 0;
    const tick = (now: number) => {
      const nextPhase = Math.min(1, (now - startedAt) / (duration * 1000));
      phaseRef.current = nextPhase;
      setPhase(nextPhase);
      if (nextPhase < 1) frame = window.requestAnimationFrame(tick);
    };
    frame = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion) return;
    const context = canvas.getContext("2d", { alpha: true });
    if (!context) return;

    let frame = 0;
    let width = 0;
    let height = 0;
    let dpr = 1;
    const glyphs = "01{}[]<>/\\=+-_";
    const streams: Array<{ x: number; y: number; speed: number; chars: string[]; alpha: number }> = [];
    const particles: Array<{ x: number; y: number; vx: number; vy: number; tx: number; ty: number; size: number; alpha: number }> = [];

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      streams.length = 0;
      const count = Math.max(12, Math.floor(width / 34));
      for (let i = 0; i < count; i += 1) {
        streams.push({
          x: (i + 0.5) * width / count,
          y: Math.random() * height,
          speed: 35 + Math.random() * 90,
          chars: Array.from({ length: 8 + Math.floor(Math.random() * 14) }, () => glyphs[Math.floor(Math.random() * glyphs.length)]),
          alpha: 0.14 + Math.random() * 0.32,
        });
      }
    };

    const seedParticles = () => {
      particles.length = 0;
      const count = Math.min(520, Math.max(180, Math.floor(width * height / 2500)));
      for (let i = 0; i < count; i += 1) {
        particles.push({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * 0.4,
          vy: (Math.random() - 0.5) * 0.4,
          tx: width / 2,
          ty: height / 2,
          size: 0.5 + Math.random() * 1.3,
          alpha: 0.15 + Math.random() * 0.65,
        });
      }
    };

    resize();
    seedParticles();
    let previous = performance.now();
    const draw = (now: number) => {
      const elapsed = Math.min((now - previous) / 1000, 0.05);
      previous = now;
      context.clearRect(0, 0, width, height);
      const timeline = phaseRef.current;
      const streamStrength = Math.max(0, Math.min(1, (timeline - 0.17) / 0.22)) * Math.max(0, 1 - (timeline - 0.53) / 0.13);
      if (streamStrength > 0) {
        context.font = "11px Consolas, monospace";
        context.textAlign = "center";
        streams.forEach((stream) => {
          stream.y += stream.speed * elapsed;
          if (stream.y > height + 180) stream.y = -100;
          stream.chars.forEach((char, index) => {
            context.globalAlpha = streamStrength * stream.alpha * (1 - index / stream.chars.length);
            context.fillStyle = "#ffffff";
            context.fillText(char, stream.x, stream.y - index * 13);
          });
        });
      }
      const converge = Math.max(0, Math.min(1, (timeline - 0.39) / 0.10));
      const disperse = Math.max(0, 1 - Math.max(0, (timeline - 0.68) / 0.11));
      particles.forEach((particle) => {
        if (converge > 0) {
          const ease = converge * converge * (3 - 2 * converge);
          particle.x += (particle.tx - particle.x) * 0.018 * ease;
          particle.y += (particle.ty - particle.y) * 0.018 * ease;
        } else {
          particle.x += particle.vx;
          particle.y += particle.vy;
        }
        if (particle.x < 0 || particle.x > width || particle.y < 0 || particle.y > height) {
          particle.x = Math.random() * width;
          particle.y = Math.random() * height;
        }
        const alpha = particle.alpha * (timeline < 0.4 ? 0.75 : disperse);
        if (alpha > 0.015) {
          context.globalAlpha = alpha;
          context.fillStyle = "#ffffff";
          context.fillRect(particle.x, particle.y, particle.size, particle.size);
        }
      });
      context.globalAlpha = 1;
      frame = window.requestAnimationFrame(draw);
    };
    frame = window.requestAnimationFrame(draw);
    window.addEventListener("resize", resize);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
    };
  }, []);

  const progress = fallback ? 100 : appReady ? 100 : Math.max(0, Math.min(97, phase * 100));
  const logCount = Math.min(LOG_MESSAGES.length, Math.floor(phase * 24));
  const status = progress >= 100 ? "SYSTEM READY" : progress < 35 ? "INITIALIZING SYSTEM" : progress < 72 ? "ASSEMBLING INTERFACE" : "VERIFYING MODULES";

  return (
    <div className={`boot-preview ${fallback ? "boot-preview--fallback" : ""} ${exiting ? "is-exiting" : ""}`} role="status" aria-label="ArmoryX application loading">
      <canvas ref={canvasRef} className="boot-preview__fx" aria-hidden="true" />
      <div className="boot-preview__vignette" aria-hidden="true" />
      <div className={`boot-preview__terminal ${phase > 0.015 ? "is-visible" : ""}`} aria-hidden="true">
        {LOG_MESSAGES.slice(0, logCount).map((line) => <div className="boot-preview__line" key={line}>{line}</div>)}
      </div>
      <div className="boot-preview__panels" aria-hidden="true">
        <div className={`boot-preview__panel boot-preview__panel--1 ${phase > 0.18 ? "is-visible" : ""}`} data-title="ARMORYX / CORE INITIALIZATION">
          <span>[ OK ] loading interface kernel</span><span>[ OK ] resolving visual modules</span><span>[ OK ] preparing render pipeline</span><span>[ OK ] checking application routes</span><span>[ OK ] initializing session layer</span>
        </div>
        <div className={`boot-preview__panel boot-preview__panel--2 ${phase > 0.27 ? "is-visible" : ""}`} data-title="ARMORYX / MODULE STATUS">
          <span>core.interface ........ READY</span><span>core.motion ........... READY</span><span>security.sources ...... LOADED</span><span>evidence.workspace .... STANDBY</span><span>assistant.bridge ...... WAITING</span>
        </div>
        <div className={`boot-preview__panel boot-preview__panel--3 ${phase > 0.34 ? "is-visible" : ""}`} data-title="ARMORYX / ENVIRONMENT">
          <span>scene.graph ........... BUILT</span><span>layout.system ......... ALIGNED</span><span>animation.queue ....... PREPARED</span><span>brand.identity ......... VERIFIED</span>
        </div>
      </div>
      <div className={`boot-preview__brand ${phase > 0.49 ? "is-visible" : ""}`} aria-label="ArmoryX">
        <div className="boot-preview__rings" aria-hidden="true"><i /><i /><i /></div>
        <div className="boot-preview__wordmark"><span className="boot-preview__armory">Armory</span><b className="boot-preview__x">X</b></div>
        <div className={`boot-preview__rule ${phase > 0.72 ? "is-visible" : ""}`} />
        <div className={`boot-preview__online ${phase > 0.72 ? "is-visible" : ""}`}>SYSTEM ONLINE</div>
      </div>
      <div className={`boot-preview__loader ${phase > 0.76 ? "is-visible" : ""}`}>
        <div className="boot-preview__bar">
          <div className="boot-preview__fill" style={{ width: `${phase > 0.76 ? Math.min(100, (phase - 0.76) / 0.21 * 100) : 0}%` }} />
          <div className="boot-preview__barlogo" style={{ left: `${phase > 0.76 ? Math.min(100, (phase - 0.76) / 0.21 * 100) : 0}%` }}>Armory<b>X</b></div>
        </div>
        <div className="boot-preview__caption"><i />{status}</div>
      </div>
    </div>
  );
}
