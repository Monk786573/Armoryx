import { useCallback, useEffect, useRef, useState } from "react";
import Lenis from "lenis";
import { Moon, Sun } from "lucide-react";
import TubesBackground from "@/components/TubesBackground";
import Reveal from "@/components/Reveal";
import ChatPage from "@/components/ChatPage";

type Theme = "dark" | "light";

/* ────────────────────────────────────────────── loader ── */

function Loader({ onDone }: { onDone: () => void }) {
  const [ready, setReady] = useState(document.readyState === "complete");
  const [leaving, setLeaving] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const update = () => {
      if (document.readyState === "complete") setReady(true);
    };
    update();
    document.addEventListener("readystatechange", update);
    window.addEventListener("load", update);
    return () => {
      document.removeEventListener("readystatechange", update);
      window.removeEventListener("load", update);
    };
  }, []);

  useEffect(() => {
    if (!ready) return;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const hold = window.setTimeout(() => setLeaving(true), reduceMotion ? 120 : 900);
    const done = window.setTimeout(onDone, reduceMotion ? 120 : 1420);
    return () => {
      window.clearTimeout(hold);
      window.clearTimeout(done);
    };
  }, [ready, onDone]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const context = canvas.getContext("2d");
    if (!context) return;
    let raf = 0;
    let width = 0;
    let height = 0;
    const particles: Array<{ x: number; y: number; vx: number; vy: number; red: boolean; size: number }> = [];

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    const resetParticle = (particle: (typeof particles)[number], initial = false) => {
      const angle = Math.random() * Math.PI * 2;
      const radius = Math.max(width, height) * (initial ? 0.22 + Math.random() * 0.28 : 0.5);
      particle.x = width / 2 + Math.cos(angle) * radius;
      particle.y = height / 2 + Math.sin(angle) * radius;
      particle.vx = 0;
      particle.vy = 0;
    };
    resize();
    const count = width < 600 ? 220 : navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4 ? 420 : 680;
    for (let i = 0; i < count; i += 1) {
      const particle = { x: 0, y: 0, vx: 0, vy: 0, red: i % 13 === 0, size: i % 9 === 0 ? 1.8 : 1 };
      resetParticle(particle, true);
      particles.push(particle);
    }
    const draw = () => {
      context.clearRect(0, 0, width, height);
      const convergence = ready ? 0.003 : 0.0002;
      particles.forEach((particle) => {
        const dx = width / 2 - particle.x;
        const dy = height / 2 - particle.y;
        particle.vx += dx * convergence;
        particle.vy += dy * convergence;
        particle.vx *= 0.96;
        particle.vy *= 0.96;
        particle.x += particle.vx;
        particle.y += particle.vy;
        if (Math.abs(dx) + Math.abs(dy) < 18) resetParticle(particle);
        context.fillStyle = particle.red ? "#ff3030" : "#ffffff";
        context.globalAlpha = particle.red ? 0.7 : 0.55;
        context.fillRect(particle.x, particle.y, particle.size, particle.size);
      });
      context.globalAlpha = 1;
      raf = requestAnimationFrame(draw);
    };
    draw();
    window.addEventListener("resize", resize);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, [ready]);

  const logs = [
    "[00:00:00.018] ARMORYX/KERNEL  boot image mounted",
    "[00:00:00.041]  OK  runtime interface initialized",
    "[00:00:00.084]  OK  document subsystem attached",
    "[00:00:00.121]  ..  loading armoryx modules",
    "[00:00:00.166]  OK  navigation registry",
    "[00:00:00.203]  OK  incident knowledge index",
    "[00:00:00.248]  ..  connecting interface routes",
  ];
  const code = ["AX-CORE / 04", "if (system.ready)", "{", "  compose(interface);", "  await render();", "  publish(\"SYSTEM ONLINE\");", "}"];

  return (
    <div className={`armoryx-swarm fixed inset-0 z-50 overflow-hidden ${ready ? "is-ready" : ""} ${leaving ? "armoryx-swarm--leaving" : ""}`}>
      <canvas ref={canvasRef} className="armoryx-swarm__particles" aria-hidden="true" />
      <div className="armoryx-swarm__terminal" aria-hidden="true">
        {logs.map((line, index) => <div key={line} style={{ animationDelay: `${index * 170}ms` }}>{line}</div>)}
      </div>
      <div className="armoryx-swarm__panels" aria-hidden="true">
        {[0, 1, 2, 3].map((panel) => (
          <div className={`armoryx-swarm__panel armoryx-swarm__panel--${panel + 1}`} key={panel}>
            {code.map((line) => <div key={`${panel}-${line}`}>{line}</div>)}
          </div>
        ))}
      </div>
      <div className="armoryx-swarm__streams" aria-hidden="true">
        {Array.from({ length: 14 }, (_, index) => <i key={index} style={{ left: `${(index * 17) % 100}%`, animationDelay: `${index * 90}ms` }} />)}
      </div>
      <div className="armoryx-swarm__core">
        <div className="armoryx-swarm__rings" aria-hidden="true">
          <i /><i /><i />
          <b className="armoryx-swarm__orbit armoryx-swarm__orbit--1" />
          <b className="armoryx-swarm__orbit armoryx-swarm__orbit--2" />
        </div>
        <div className="armoryx-swarm__logo" aria-label="ArmoryX"><span>Armory</span><b>X</b></div>
        <div className="armoryx-swarm__rule" aria-hidden="true" />
        <div className="armoryx-swarm__status">{ready ? "SYSTEM ONLINE" : "INITIALIZING"}</div>
      </div>
      <div className={`armoryx-swarm__loader ${ready ? "is-ready" : ""}`} role="progressbar" aria-label="Application loading" aria-valuemin={0} aria-valuemax={100} aria-valuenow={ready ? 100 : document.readyState === "interactive" ? 65 : 10}>
        {ready ? <div className="armoryx-swarm__loader-ready" /> : <div className="armoryx-swarm__loader-pending" />}
      </div>
    </div>
  );
}

/* ─────────────────────────────────────── content data ── */

const NAV = [
  ["Problem", "#problem"],
  ["Solution", "#solution"],
  ["Technology", "#technology"],
  ["Categories", "#categories"],
  ["How It Works", "#how-it-works"],
] as const;

const PROBLEMS = [
  ["01", "Scattered Evidence", "Screenshots, messages, transaction records, emails and notifications live in different places."],
  ["02", "Missing Information", "Key details that a report depends on are easy to overlook in the confusion."],
  ["03", "Confusing Timelines", "Reconstructing what happened, and in what order, is difficult under stress."],
  ["04", "Unclear Reporting", "Understanding what to report — and to whom — is rarely straightforward."],
] as const;

const SOLUTION = [
  ["01", "Collect", "Gather incident details and supporting documents."],
  ["02", "Organize", "Structure the supplied information."],
  ["03", "Analyze", "Retrieve relevant knowledge and identify information gaps."],
  ["04", "Report", "Generate a structured incident summary with references."],
] as const;

const TECH = [
  ["Document processing", "Ingests the files and details you supply."],
  ["Semantic retrieval", "Finds the knowledge that actually matches your incident."],
  ["Context-aware RAG", "Grounds every response in retrieved sources."],
  ["Evidence matching", "Links each finding back to your own material."],
  ["Missing-information detection", "Shows what a complete report still needs."],
  ["Source-backed responses", "No claims without a reference."],
] as const;

const CATEGORIES = [
  ["01", "Payment & UPI Fraud", "Unauthorized transactions · suspicious payment requests · payment impersonation."],
  ["02", "Phishing & Online Scams", "Suspicious messages · fake websites · fraudulent communications."],
  ["03", "Identity Theft & Impersonation", "Fake profiles · identity misuse · unauthorized account activity."],
  ["04", "E-commerce & Shopping Fraud", "Fake sellers · non-delivery complaints · refund-related disputes."],
  ["05", "Account Compromise", "Unauthorized access · suspicious login alerts · recovery problems."],
] as const;

const STEPS = [
  "Select an incident category",
  "Enter incident details",
  "Upload supporting documents",
  "AI processes the information",
  "RAG retrieves relevant knowledge",
  "Evidence is organized and evaluated",
  "A structured incident report is generated",
] as const;

const FOOTER_LINKS = ["About ArmoryX", "Incident Categories", "Technology", "Privacy", "Disclaimer"] as const;

/* ───────────────────────────────────────────── sections ── */

function Section({
  id,
  kicker,
  title,
  children,
  center = false,
}: {
  id?: string;
  kicker: string;
  title: string;
  children?: React.ReactNode;
  center?: boolean;
}) {
  return (
    <section id={id} className="relative z-10 mx-auto w-full max-w-6xl px-6 py-28 md:py-40">
      <Reveal>
        <p className="mb-6 font-mono text-[11px] uppercase tracking-[0.35em] text-fg/40">
          <span className="text-[#e11d2e]">{kicker.slice(0, 2)}</span>
          {kicker.slice(2)}
        </p>
      </Reveal>
      <Reveal delay={90}>
        <h2
          className={`max-w-3xl text-balance text-4xl font-medium leading-[1.08] tracking-[-0.02em] md:text-6xl ${
            center ? "mx-auto text-center" : ""
          }`}
        >
          {title}
        </h2>
      </Reveal>
      {children}
    </section>
  );
}

function App() {
  const [loaded, setLoaded] = useState(false);
  const [chatRoute, setChatRoute] = useState(() =>
    typeof window !== "undefined" ? window.location.hash === "#chat" : false,
  );
  const [theme, setTheme] = useState<Theme>(() => {
    if (typeof window === "undefined") return "dark";
    let saved: string | null = null;
    try {
      saved = window.localStorage.getItem("armoryx-theme");
    } catch {
      // Storage can be unavailable in privacy/restricted browser contexts.
    }
    if (saved === "dark" || saved === "light") return saved;
    return typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-color-scheme: light)").matches
      ? "light"
      : "dark";
  });
  const finishLoading = useCallback(() => setLoaded(true), []);

  useEffect(() => {
    document.documentElement.classList.toggle("light", theme === "light");
    try {
      window.localStorage.setItem("armoryx-theme", theme);
    } catch {
      // The selected theme still applies for this session if storage is unavailable.
    }
  }, [theme]);

  useEffect(() => {
    const lenis = new Lenis({
      smoothWheel: true,
      syncTouch: true,
      touchMultiplier: 1,
    });
    let raf = 0;
    const frame = (time: number) => {
      lenis.raf(time);
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      lenis.destroy();
    };
  }, []);

  useEffect(() => {
    const onHashChange = () => setChatRoute(window.location.hash === "#chat");
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  if (chatRoute) return <ChatPage />;

  return (
    <div className="min-h-screen bg-bg font-sans text-fg antialiased">
      {!loaded && <Loader onDone={finishLoading} />}

      <div
        data-armoryx-page
        className={`transition-[opacity,transform] duration-700 ${
          loaded ? "scale-100 opacity-100" : "scale-[1.06] opacity-0"
        }`}
      >
        <TubesBackground theme={theme} />

        {/* nav */}
        <header className="fixed inset-x-0 top-0 z-40 border-b border-fg/10 bg-bg/85">
          <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
            <a href="#top" className="flex items-center gap-2.5">
              <svg width="20" height="20" viewBox="0 0 32 32" fill="none" aria-hidden="true">
                <path className="fill-fg" d="M9 24 16 8l7 16h-4.2L16 16.6 13.2 24z" />
              </svg>
              <span className="text-sm font-semibold tracking-[0.22em]">ARMORYX</span>
            </a>
            <nav className="hidden gap-8 md:flex">
              {NAV.map(([label, href]) => (
                <a
                  key={href}
                  href={href}
                  className="font-mono text-[11px] uppercase tracking-[0.2em] text-fg/50 transition-colors hover:text-fg"
                >
                  {label}
                </a>
              ))}
            </nav>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
                aria-label={theme === "dark" ? "Switch to light theme" : "Switch to dark theme"}
                className="flex h-9 w-9 items-center justify-center border border-fg/25 text-fg/70 transition-colors hover:border-fg hover:text-fg"
              >
                {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              </button>
              <a
                href="#top"
                className="hidden border border-fg/25 px-4 py-2 font-mono text-[11px] uppercase tracking-[0.2em] transition-colors hover:bg-fg hover:text-bg md:block"
              >
                Explore
              </a>
            </div>
          </div>
        </header>

        <main id="top" className="relative z-10">
          {/* hero */}
          <section className="relative flex min-h-screen flex-col items-center justify-center px-6 text-center">
            <Reveal>
              <p className="mb-8 font-mono text-[11px] uppercase tracking-[0.4em] text-fg/40">
                Armory-grade incident intelligence
              </p>
            </Reveal>
            <Reveal delay={120}>
              <h1 className="text-balance text-6xl font-medium leading-[0.98] tracking-[-0.03em] md:text-8xl">
                ARMORY<span className="text-[#e11d2e]">X</span>
              </h1>
            </Reveal>
            <Reveal delay={260}>
              <p className="mt-8 max-w-md text-lg font-light leading-relaxed text-fg/60">
                Intelligent Cyber Incident Analysis &amp; Evidence Intelligence.
              </p>
            </Reveal>
            <Reveal delay={400}>
              <p className="mt-4 max-w-md text-sm font-light leading-relaxed text-fg/40">
                Turn scattered cyber incident information into structured evidence, meaningful insights and
                reliable reporting guidance.
              </p>
            </Reveal>
            <Reveal delay={540}>
              <div className="mt-12 flex flex-wrap items-center justify-center gap-4">
                <a
                  href="#solution"
                  className="bg-fg px-8 py-3.5 font-mono text-[12px] uppercase tracking-[0.2em] text-bg transition-colors hover:bg-[#e11d2e] hover:text-white"
                >
                  Explore Intelligence
                </a>
                <a
                  href="#how-it-works"
                  className="border border-fg/25 px-8 py-3.5 font-mono text-[12px] uppercase tracking-[0.2em] transition-colors hover:border-fg"
                >
                  How It Works
                </a>
                <a
                  href="#chat"
                  className="border border-[#00D4FF]/60 bg-[#00D4FF]/10 px-8 py-3.5 font-mono text-[12px] uppercase tracking-[0.2em] text-[#00D4FF] transition-colors hover:bg-[#00D4FF] hover:text-[#050914]"
                >
                  Let&apos;s Chat
                </a>
              </div>
            </Reveal>
          </section>

          {/* problem */}
          <Section id="problem" kicker="01 · The Problem" title="Cyber incidents leave behind scattered evidence.">
            <Reveal delay={180}>
              <p className="mt-6 max-w-2xl text-base font-light leading-relaxed text-fg/60">
                Cyber incidents can leave people with disconnected screenshots, messages, transaction
                records, emails and notifications. Organizing these details and understanding what to report
                can be difficult.
              </p>
            </Reveal>
            <div className="mt-16 grid gap-px border border-fg/10 bg-fg/10 sm:grid-cols-2 lg:grid-cols-4">
              {PROBLEMS.map(([num, title, body], i) => (
                <Reveal key={num} delay={i * 110}>
                  <div className="group h-full bg-bg p-7 transition-colors duration-300 hover:bg-fg/[0.04]">
                    <p className="font-mono text-[11px] tracking-[0.3em] text-[#e11d2e]">{num}</p>
                    <h3 className="mt-5 text-lg font-medium">{title}</h3>
                    <p className="mt-3 text-sm font-light leading-relaxed text-fg/50">{body}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </Section>

          {/* solution */}
          <Section id="solution" kicker="02 · Our Solution" title="From scattered information to structured intelligence.">
            <Reveal delay={180}>
              <p className="mt-6 max-w-2xl text-base font-light leading-relaxed text-fg/60">
                ArmoryX combines Generative AI, RAG and structured evidence organization to help users
                understand and document cyber incidents.
              </p>
            </Reveal>
            <div className="mt-16 grid gap-px border border-fg/10 bg-fg/10 sm:grid-cols-2 lg:grid-cols-4">
              {SOLUTION.map(([num, title, body], i) => (
                <Reveal key={num} delay={i * 110}>
                  <div className="h-full bg-bg p-7">
                    <p className="font-mono text-[11px] tracking-[0.3em] text-fg/30">{num}</p>
                    <h3 className="mt-5 text-lg font-medium">
                      <span className="mr-2 inline-block h-1.5 w-1.5 bg-[#e11d2e]" aria-hidden="true" />
                      {title}
                    </h3>
                    <p className="mt-3 text-sm font-light leading-relaxed text-fg/50">{body}</p>
                    {i < SOLUTION.length - 1 && (
                      <p className="mt-6 font-mono text-[10px] uppercase tracking-[0.3em] text-fg/25">↓</p>
                    )}
                  </div>
                </Reveal>
              ))}
            </div>
          </Section>

          {/* technology */}
          <Section id="technology" kicker="03 · Technology" title="Beyond chatbots. Towards evidence-based intelligence.">
            <div className="mt-14 grid gap-x-12 gap-y-10 md:grid-cols-2">
              {TECH.map(([title, body], i) => (
                <Reveal key={title} delay={i * 90}>
                  <div className="border-l border-fg/15 pl-6">
                    <h3 className="font-mono text-sm uppercase tracking-[0.15em]">{title}</h3>
                    <p className="mt-2 text-sm font-light text-fg/50">{body}</p>
                  </div>
                </Reveal>
              ))}
            </div>
            <Reveal delay={200}>
              <p className="mt-14 max-w-2xl text-sm font-light leading-relaxed text-fg/40">
                ArmoryX organizes and structures what you supply — it does not independently prove fraud or
                identify criminals.
              </p>
            </Reveal>
          </Section>

          {/* categories */}
          <Section id="categories" kicker="04 · Categories" title="Five incident categories. One intelligence platform.">
            <div className="mt-14 border-t border-fg/10">
              {CATEGORIES.map(([num, title, body], i) => (
                <Reveal key={num} delay={i * 80}>
                  <div className="group grid grid-cols-[auto_1fr] items-baseline gap-6 border-b border-fg/10 py-7 transition-colors md:grid-cols-[80px_1fr_auto]">
                    <span className="font-mono text-sm text-[#e11d2e]">{num}</span>
                    <div>
                      <h3 className="text-xl font-medium transition-transform duration-300 group-hover:translate-x-2 md:text-2xl">
                        {title}
                      </h3>
                      <p className="mt-2 text-sm font-light text-fg/50">{body}</p>
                    </div>
                    <span className="hidden font-mono text-[11px] uppercase tracking-[0.25em] text-fg/30 opacity-0 transition-opacity duration-300 group-hover:opacity-100 md:block">
                      Explore →
                    </span>
                  </div>
                </Reveal>
              ))}
            </div>
          </Section>

          {/* how it works */}
          <Section id="how-it-works" kicker="05 · How It Works" title="From incident information to actionable intelligence.">
            <ol className="mt-14 space-y-0 border-l border-fg/15">
              {STEPS.map((step, i) => (
                <Reveal key={step} delay={i * 90}>
                  <li className="group relative flex items-baseline gap-6 py-5 pl-8">
                    <span
                      className="absolute -left-[5px] top-8 h-2 w-2 rounded-full bg-fg/30 transition-colors group-hover:bg-[#e11d2e]"
                      aria-hidden="true"
                    />
                    <span className="font-mono text-xs text-fg/30">{String(i + 1).padStart(2, "0")}</span>
                    <span className="text-lg font-light md:text-xl">{step}</span>
                  </li>
                </Reveal>
              ))}
            </ol>
          </Section>

          {/* closing CTA */}
          <section className="relative z-10 flex min-h-[80vh] flex-col items-center justify-center px-6 text-center">
            <Reveal>
              <h2 className="max-w-3xl text-balance text-4xl font-medium leading-[1.05] tracking-[-0.02em] md:text-6xl">
                Understand the incident. Organize the evidence. Find the right guidance.
              </h2>
            </Reveal>
            <Reveal delay={160}>
              <p className="mt-8 max-w-xl text-base font-light text-fg/50">
                ArmoryX brings cybersecurity knowledge and evidence organization together in one intelligent
                platform.
              </p>
            </Reveal>
            <Reveal delay={300}>
              <a
                href="#top"
                className="mt-12 bg-fg px-10 py-4 font-mono text-[12px] uppercase tracking-[0.2em] text-bg transition-colors hover:bg-[#e11d2e] hover:text-white"
              >
                Explore ArmoryX
              </a>
            </Reveal>
          </section>
        </main>

        {/* footer */}
        <footer className="relative z-10 border-t border-fg/10">
          <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-6 px-6 py-10 md:flex-row">
            <span className="font-mono text-[11px] uppercase tracking-[0.25em] text-fg/40">
              © 2026 ArmoryX
            </span>
            <nav className="flex flex-wrap justify-center gap-x-7 gap-y-2">
              {FOOTER_LINKS.map((label) => (
                <a
                  key={label}
                  href="#top"
                  className="font-mono text-[11px] uppercase tracking-[0.2em] text-fg/40 transition-colors hover:text-fg"
                >
                  {label}
                </a>
              ))}
            </nav>
          </div>
        </footer>
      </div>
    </div>
  );
}

export default App;
