import { useCallback, useEffect, useState } from "react";
import Lenis from "lenis";
import TubesBackground from "@/components/TubesBackground";
import Reveal from "@/components/Reveal";
import ChatPage from "@/components/ChatPage";
import BootAnimation from "@/components/BootAnimation";
import MonitorStage from "@/components/MonitorStage";
import CyberGlobeBackground from "@/components/CyberGlobeBackground";

type Theme = "dark" | "light";

/* ─────────────────────────────────────── content data ── */

const NAV = [
  ["Problem", "#problem"],
  ["Solution", "#solution"],
  ["Technology", "#technology"],
  ["AI + RAG", "#ai-rag"],
  ["Categories", "#categories"],
  ["Resources", "#resources"],
  ["How It Works", "#how-it-works"],
] as const;

const PROBLEMS = [
  ["01", "Scattered Evidence", "Screenshots, messages, transaction records, emails and notifications live in different places."],
  ["02", "Missing Information", "Key details that a report depends on are easy to overlook in the confusion."],
  ["03", "Confusing Timelines", "Reconstructing what happened, and in what order, is difficult under stress."],
  ["04", "Unclear Reporting", "Understanding what to report — and to whom — is rarely straightforward."],
] as const;

const TECH = [
  ["Document processing", "Ingests the files and details you supply."],
  ["Semantic retrieval", "Finds the knowledge that actually matches your incident."],
  ["Context-aware RAG", "Grounds every response in retrieved sources."],
  ["Evidence matching", "Links each finding back to your own material."],
  ["Missing-information detection", "Shows what a complete report still needs."],
  ["Source-backed responses", "No claims without a reference."],
] as const;

const AI_RAG_ARCHITECTURE = [
  ["USER INPUT", "Incident details and supplied evidence"],
  ["INCIDENT UNDERSTANDING", "Structure the reported events and information"],
  ["EVIDENCE ORGANISATION", "Keep supplied material coherent and reviewable"],
  ["KNOWLEDGE RETRIEVAL", "Find relevant supporting information"],
  ["SOURCE-BASED GUIDANCE", "Connect guidance to referenced sources"],
  ["STRUCTURED REPORT", "Prepare a clear incident summary and next-step outline"],
] as const;

const CATEGORIES = [
  {
    num: "01",
    title: "Payment & UPI Fraud",
    description: "Unauthorized transactions, suspicious payment requests and payment impersonation.",
    purpose: "Document payment activity and the reported sequence of events.",
    relevance: "Useful when transaction records, requests or account statements are available.",
    help: "ArmoryX helps organize supplied evidence and identify details that may be missing.",
  },
  {
    num: "02",
    title: "Phishing & Online Scams",
    description: "Suspicious messages, fake websites and fraudulent communications.",
    purpose: "Bring suspicious communications and claimed sources into context.",
    relevance: "Relevant for reports involving links, messages, calls or impersonation.",
    help: "ArmoryX helps preserve descriptions and source information for a structured review.",
  },
  {
    num: "03",
    title: "Identity Theft & Impersonation",
    description: "Fake profiles, identity misuse and unauthorized account activity.",
    purpose: "Record alleged identity misuse and the evidence supplied for the report.",
    relevance: "Relevant where accounts, profiles or personal information may have been misused.",
    help: "ArmoryX helps organize records and chronology without independently verifying identity claims.",
  },
  {
    num: "04",
    title: "E-commerce & Shopping Fraud",
    description: "Fake sellers, non-delivery complaints and refund-related disputes.",
    purpose: "Structure marketplace communications, orders and payment records.",
    relevance: "Useful for disputes involving sellers, deliveries or advertised purchases.",
    help: "ArmoryX helps align supplied evidence and highlight gaps for follow-up.",
  },
  {
    num: "05",
    title: "Account Compromise",
    description: "Unauthorized access, suspicious login alerts and recovery problems.",
    purpose: "Capture reported access activity and recovery or notification records.",
    relevance: "Relevant when an account or connected service may have been accessed without permission.",
    help: "ArmoryX helps organize alerts and events into a reviewable incident timeline.",
  },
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

const TRUSTED_RESOURCES = [
  {
    name: "National Cyber Crime Reporting Portal",
    description: "Official Indian portal for reporting cybercrime incidents.",
    url: "https://cybercrime.gov.in/",
  },
  {
    name: "CERT-In",
    description: "Indian Computer Emergency Response Team advisories and cybersecurity guidance.",
    url: "https://www.cert-in.org.in/",
  },
  {
    name: "Cyber Swachhta Kendra",
    description: "Government of India botnet and malware cleaning initiative.",
    url: "https://www.csk.gov.in/",
  },
  {
    name: "Reserve Bank of India",
    description: "Official RBI guidance on banking and payment concerns.",
    url: "https://www.rbi.org.in/",
  },
  {
    name: "NPCI",
    description: "National Payments Corporation of India information and payment-system resources.",
    url: "https://www.npci.org.in/",
  },
  {
    name: "National Consumer Helpline",
    description: "Consumer grievance support and guidance operated through the Consumer Affairs system.",
    url: "https://consumerhelpline.gov.in/",
  },
] as const;

const WORKFLOW = [
  ["01", "DESCRIBE", "Understand the reported incident.", "Structure what happened, when it happened, and what information is available."],
  ["02", "ORGANISE", "Bring incident information together.", "Keep supplied details and evidence in a coherent, reviewable workspace."],
  ["03", "TIMELINE", "Arrange events chronologically.", "Place reported events and records in sequence to identify gaps and inconsistencies."],
  ["04", "NEXT STEPS", "Present appropriate guidance and official resources.", "Prepare a clear summary and point toward relevant official reporting channels."],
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
          <span className="text-[#FF3030]">{kicker.slice(0, 2)}</span>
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
  const [heroDive, setHeroDive] = useState(false);
  const [workflowStep, setWorkflowStep] = useState(0);
  const [chatRoute, setChatRoute] = useState(() =>
    typeof window !== "undefined" ? window.location.hash === "#chat" : false,
  );
  const [theme] = useState<Theme>("dark");
  const finishLoading = useCallback(() => setLoaded(true), []);
  const diveToPlatform = () => {
    setHeroDive(true);
    window.setTimeout(() => {
      document.getElementById("solution")?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 320);
    window.setTimeout(() => setHeroDive(false), 1100);
  };

  useEffect(() => {
    document.documentElement.classList.remove("light");
  }, []);

  useEffect(() => {
    const updateHeroDive = () => {
      const hero = document.querySelector<HTMLElement>(".armoryx-hero");
      if (!hero) return;
      const progress = Math.min(1, Math.max(0, -hero.getBoundingClientRect().top / (hero.offsetHeight * 0.72)));
      hero.style.setProperty("--hero-dive-progress", String(progress));
      const screenTransition = hero.querySelector<HTMLElement>(".armoryx-screen-transition");
      if (screenTransition) {
        const entering = Math.min(1, Math.max(0, (progress - 0.72) / 0.28));
        const heroBottom = hero.getBoundingClientRect().bottom;
        const leaving = heroBottom < window.innerHeight * 0.5
          ? Math.min(1, Math.max(0, heroBottom / (window.innerHeight * 0.5)))
          : 1;
        screenTransition.style.opacity = String(entering * leaving);
      }
      const content = hero.querySelector<HTMLElement>(".armoryx-hero__content");
      if (content) {
        content.style.opacity = String(1 - progress * 1.15);
        content.style.transform = `translateY(${-progress * 28}px)`;
      }
    };
    updateHeroDive();
    window.addEventListener("scroll", updateHeroDive, { passive: true });
    return () => window.removeEventListener("scroll", updateHeroDive);
  }, []);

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

  useEffect(() => {
    const panels = [...document.querySelectorAll<HTMLElement>("[data-workflow-panel]")];
    if (!panels.length) return;
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (!visible) return;
        const index = panels.indexOf(visible.target);
        if (index >= 0) setWorkflowStep(index);
      },
      { rootMargin: "-28% 0px -28% 0px", threshold: [0.15, 0.35, 0.55] },
    );
    panels.forEach((panel) => observer.observe(panel));
    return () => observer.disconnect();
  }, [chatRoute]);

  useEffect(() => {
    if (chatRoute) return;

    type GsapWindow = Window & {
      gsap?: {
        registerPlugin: (plugin: unknown) => void;
        timeline: (options?: Record<string, unknown>) => {
          fromTo: (...args: unknown[]) => unknown;
          set: (...args: unknown[]) => unknown;
          to: (...args: unknown[]) => unknown;
        };
        context: (callback: () => void) => { revert: () => void };
      };
      ScrollTrigger?: unknown;
    };

    const win = window as GsapWindow;
    let context: { revert: () => void } | null = null;
    let cancelled = false;
    const loadScript = (src: string) => {
      const existing = document.querySelector<HTMLScriptElement>(`script[src="${src}"]`);
      if (existing) {
        return existing.dataset.loaded === "true"
          ? Promise.resolve()
          : new Promise<void>((resolve, reject) => {
              existing.addEventListener("load", () => resolve(), { once: true });
              existing.addEventListener("error", () => reject(new Error(`Unable to load ${src}`)), { once: true });
            });
      }
      return new Promise<void>((resolve, reject) => {
        const script = document.createElement("script");
        script.src = src;
        script.async = true;
        script.onload = () => {
          script.dataset.loaded = "true";
          resolve();
        };
        script.onerror = () => reject(new Error(`Unable to load ${src}`));
        document.head.appendChild(script);
      });
    };

    loadScript("https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/gsap.min.js")
      .then(() => loadScript("https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/ScrollTrigger.min.js"))
      .then(() => {
        if (cancelled) return;
        const gsap = win.gsap;
        if (!gsap || !win.ScrollTrigger) return;
        gsap.registerPlugin(win.ScrollTrigger);
        context = gsap.context(() => {
          const solution = document.querySelector("#solution");
          const panels = [...document.querySelectorAll<HTMLElement>("[data-workflow-panel]")];
          if (!solution || !panels.length) return;
          gsap.timeline({
            scrollTrigger: {
              trigger: solution,
              start: "top top",
              end: "bottom bottom",
              scrub: true,
              invalidateOnRefresh: true,
            },
          });
          panels.forEach((panel, index) => {
            if (!win.ScrollTrigger) return;
            const ScrollTriggerCtor = win.ScrollTrigger as {
              create: (options: Record<string, unknown>) => unknown;
            };
            ScrollTriggerCtor.create({
              trigger: panel,
              start: "top 58%",
              end: "bottom 42%",
              onEnter: () => setWorkflowStep(index),
              onEnterBack: () => setWorkflowStep(index),
            });
          });
        });
      })
      .catch((error) => console.warn("GSAP ScrollTrigger unavailable.", error));

    return () => {
      cancelled = true;
      context?.revert();
    };
  }, [chatRoute]);

  if (chatRoute) return <ChatPage />;

  return (
    <div className="min-h-screen bg-bg font-sans text-fg antialiased">
      {!loaded && <BootAnimation onDone={finishLoading} />}

      <div
        data-armoryx-page
        className={`transition-[opacity,transform] duration-700 ${
          loaded ? "scale-100 opacity-100" : "scale-[1.06] opacity-0"
        }`}
      >
        <TubesBackground theme={theme} diving={heroDive} sceneStep={workflowStep} />
        <CyberGlobeBackground />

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
              <a
                href="#solution"
                className="hidden border border-fg/25 px-4 py-2 font-mono text-[11px] uppercase tracking-[0.2em] transition-colors hover:bg-fg hover:text-bg md:block"
              >
                Explore
              </a>
            </div>
          </div>
        </header>

        <main id="top" className="relative z-10">
          {/* hero */}
          <section className="armoryx-hero relative flex min-h-[100svh] flex-col items-center justify-center overflow-hidden px-6 text-center">
            <div className="armoryx-hero__grid" aria-hidden="true" />
            <div className="armoryx-hero__crosshair" aria-hidden="true" />
            <div className="armoryx-hero-monitor" aria-hidden="true">
              <MonitorStage activeStep={0} mode="hero" />
            </div>
            <div className="armoryx-screen-transition" aria-hidden="true">
              <div className="armoryx-screen-transition__terminal">
                <span>ARMORYX://SYSTEM</span>
                <span>[ OK ] incident workspace ready</span>
                <span>[ OK ] evidence pipeline ready</span>
                <span>awaiting next step_</span>
              </div>
            </div>
            <div className="armoryx-hero__content relative z-10 flex flex-col items-center">
              <Reveal>
                <p className="mb-8 font-mono text-[11px] uppercase tracking-[0.4em] text-fg/40">
                  INCIDENT INTELLIGENCE // ACTIVE
                </p>
              </Reveal>
              <Reveal delay={120}>
                <h1 className="text-balance text-6xl font-medium leading-[0.98] tracking-[-0.03em] md:text-8xl">
                  ARMORY<span className="text-[#FF3030]">X</span>
                </h1>
              </Reveal>
              <Reveal delay={260}>
                <p className="mt-8 max-w-3xl text-balance text-lg font-light leading-relaxed text-fg/70 md:text-xl">
                  BRING THE EVIDENCE TOGETHER.<br />
                  UNDERSTAND THE INCIDENT.<br />
                  PREPARE THE NEXT STEP.
                </p>
              </Reveal>
              <Reveal delay={400}>
                <p className="mt-5 max-w-xl text-sm font-light leading-relaxed text-fg/50">
                  Cybersecurity incident intelligence for organizing supplied evidence and preparing a clear next step.
                </p>
              </Reveal>
              <Reveal delay={540}>
                <div className="mt-12 flex flex-wrap items-center justify-center gap-4">
                  <a
                    href="#chat"
                    className="bg-fg px-8 py-3.5 font-mono text-[12px] uppercase tracking-[0.2em] text-bg transition-colors hover:bg-[#FF3030] hover:text-white"
                  >
                    LET&apos;S CHAT
                  </a>
                  <button
                    type="button"
                    onClick={diveToPlatform}
                    className="border border-fg/25 px-8 py-3.5 font-mono text-[12px] uppercase tracking-[0.2em] transition-colors hover:border-[#FF3030] hover:text-[#FF3030]"
                  >
                    EXPLORE PLATFORM
                  </button>
                </div>
              </Reveal>
              <button
                type="button"
                onClick={diveToPlatform}
                className="mt-6 font-mono text-[10px] uppercase tracking-[0.28em] text-fg/35 underline-offset-4 hover:text-fg hover:underline"
              >
                Skip introduction
              </button>
            </div>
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
                    <p className="font-mono text-[11px] tracking-[0.3em] text-[#FF3030]">{num}</p>
                    <h3 className="mt-5 text-lg font-medium">{title}</h3>
                    <p className="mt-3 text-sm font-light leading-relaxed text-fg/50">{body}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </Section>

          {/* solution */}
          <section id="solution" className="relative z-10 border-y border-fg/10 bg-black/35">
            <div className="mx-auto grid max-w-6xl md:grid-cols-[minmax(0,1fr)_minmax(320px,.78fr)]">
              <div className="md:block">
                <div className="flex items-center px-6 py-12 md:sticky md:top-0 md:h-screen md:py-0">
                  <MonitorStage activeStep={workflowStep} />
                </div>
              </div>
              <div className="px-6 py-24 md:py-[20vh]">
                <p className="mb-8 font-mono text-[11px] uppercase tracking-[0.35em] text-fg/40">
                  <span className="text-[#FF3030]">02</span> · Interactive workflow
                </p>
                {WORKFLOW.map(([num, title, summary, body], i) => (
                  <article
                    key={num}
                    data-workflow-panel
                    className={`armoryx-workflow-panel ${workflowStep === i ? "is-active" : ""}`}
                  >
                    <p className="font-mono text-xs tracking-[0.3em] text-[#FF3030]">{num}</p>
                    <h2 className="mt-5 text-4xl font-medium tracking-[-0.02em] md:text-5xl">{title}</h2>
                    <p className="mt-5 text-lg text-fg/75">{summary}</p>
                    <p className="mt-3 text-sm font-light leading-relaxed text-fg/50">{body}</p>
                  </article>
                ))}
              </div>
            </div>
          </section>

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

          {/* AI and RAG architecture */}
          <section id="ai-rag" className="relative z-10 mx-auto w-full max-w-6xl px-6 py-28 md:py-40">
            <Reveal>
              <p className="mb-6 font-mono text-[11px] uppercase tracking-[0.35em] text-fg/40">
                <span className="text-[#FF3030]">04</span> · AI + RAG architecture
              </p>
            </Reveal>
            <Reveal delay={90}>
              <h2 className="max-w-4xl text-balance text-4xl font-medium leading-[1.08] tracking-[-0.02em] md:text-6xl">
                Intended evidence-to-guidance pipeline.
              </h2>
            </Reveal>
            <Reveal delay={180}>
              <p className="mt-7 max-w-3xl text-base font-light leading-relaxed text-fg/55">
                This is the planned architecture for source-grounded incident assistance. The flow describes
                intended components; it does not represent an operational external AI or retrieval integration
                unless that integration has been implemented and verified.
              </p>
            </Reveal>
            <div className="armoryx-ai-rag-flow mt-14" aria-label="Intended AI and RAG architecture">
              {AI_RAG_ARCHITECTURE.map(([title, description], i) => (
                <Reveal key={title} delay={i * 75}>
                  <article className="armoryx-ai-rag-step">
                    <div className="armoryx-ai-rag-step__index">
                      {String(i + 1).padStart(2, "0")}
                    </div>
                    <div>
                      <h3>{title}</h3>
                      <p>{description}</p>
                    </div>
                    {i < AI_RAG_ARCHITECTURE.length - 1 && (
                      <span className="armoryx-ai-rag-step__arrow" aria-hidden="true">↓</span>
                    )}
                  </article>
                </Reveal>
              ))}
            </div>
            <Reveal delay={500}>
              <p className="mt-10 max-w-3xl border-l border-[#FF3030] pl-5 text-sm font-light leading-relaxed text-fg/45">
                Operational status: evidence organisation and the current chat experience are distinct from
                any verified external AI or RAG service. AI-generated suggestions should be reviewed, and
                source references should be checked before use.
              </p>
            </Reveal>
          </section>

          {/* categories */}
          <Section id="categories" kicker="05 · Categories" title="Five incident categories. One intelligence platform.">
            <div className="armoryx-category-grid mt-14">
              {CATEGORIES.map((category, i) => (
                <Reveal key={category.num} delay={i * 80}>
                  <article className="armoryx-category-card">
                    <div className="armoryx-category-card__top">
                      <span>{category.num}</span>
                      <a href="#chat" aria-label={`Organize ${category.title} evidence in chat`}>
                        OPEN ↗
                      </a>
                    </div>
                    <h3>{category.title}</h3>
                    <p className="armoryx-category-card__description">{category.description}</p>
                    <dl>
                      <div>
                        <dt>Purpose</dt>
                        <dd>{category.purpose}</dd>
                      </div>
                      <div>
                        <dt>Relevance</dt>
                        <dd>{category.relevance}</dd>
                      </div>
                      <div>
                        <dt>How ArmoryX helps</dt>
                        <dd>{category.help}</dd>
                      </div>
                    </dl>
                    <a className="armoryx-category-card__action" href="#chat">
                      ORGANISE THIS INCIDENT <span aria-hidden="true">→</span>
                    </a>
                  </article>
                </Reveal>
              ))}
            </div>
          </Section>

          {/* trusted resources */}
          <section id="resources" className="relative z-10 py-28 md:py-40">
            <div className="mx-auto w-full max-w-6xl px-6">
              <Reveal>
                <p className="mb-6 font-mono text-[11px] uppercase tracking-[0.35em] text-fg/40">
                  <span className="text-[#FF3030]">06</span> · Trusted resources
                </p>
              </Reveal>
              <Reveal delay={90}>
                <h2 className="max-w-4xl text-balance text-4xl font-medium leading-[1.08] tracking-[-0.02em] md:text-6xl">
                  Official resources for the next step.
                </h2>
              </Reveal>
              <Reveal delay={180}>
                <p className="mt-7 max-w-3xl text-sm font-light leading-relaxed text-fg/55">
                  ArmoryX lists these public resources for convenience and does not claim partnership,
                  endorsement or affiliation. Confirm applicability and follow the instructions on each official site.
                </p>
              </Reveal>
            </div>
            <div className="armoryx-resource-rail mt-14 overflow-hidden">
              <div className="armoryx-resource-track">
                {[...TRUSTED_RESOURCES, ...TRUSTED_RESOURCES].map((resource, i) => (
                  <a
                    key={`${resource.name}-${i}`}
                    className="armoryx-resource-card"
                    href={resource.url}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={`${resource.name} (opens in a new tab)`}
                  >
                    <span className="armoryx-resource-card__number">
                      {String((i % TRUSTED_RESOURCES.length) + 1).padStart(2, "0")}
                    </span>
                    <h3>{resource.name}</h3>
                    <p>{resource.description}</p>
                    <span className="armoryx-resource-card__link">VISIT OFFICIAL SITE ↗</span>
                  </a>
                ))}
              </div>
            </div>
          </section>

          {/* how it works */}
          <Section id="how-it-works" kicker="07 · How It Works" title="From incident information to actionable intelligence.">
            <ol className="mt-14 space-y-0 border-l border-fg/15">
              {STEPS.map((step, i) => (
                <Reveal key={step} delay={i * 90}>
                  <li className="group relative flex items-baseline gap-6 py-5 pl-8">
                    <span
                      className="absolute -left-[5px] top-8 h-2 w-2 rounded-full bg-fg/30 transition-colors group-hover:bg-[#FF3030]"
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
                className="mt-12 bg-fg px-10 py-4 font-mono text-[12px] uppercase tracking-[0.2em] text-bg transition-colors hover:bg-[#FF3030] hover:text-white"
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
