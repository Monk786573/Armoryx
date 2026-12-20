import { useEffect, useRef, type ReactNode } from "react";

/** Reveals children with a staggered rise once they scroll into view. */
export default function Reveal({
  children,
  delay = 0,
  className = "",
  as: Tag = "div",
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
  as?: "div" | "span";
}) {
  const ref = useRef<HTMLDivElement | HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const d = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : delay;
          window.setTimeout(() => el.classList.add("is-in"), d);
          io.unobserve(entry.target);
        });
      },
      { rootMargin: "0px 0px -12% 0px", threshold: 0.05 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [delay]);

  const base = `reveal ${className}`.trim();
  return Tag === "span" ? (
    <span ref={ref as React.RefObject<HTMLSpanElement>} className={base}>
      {children}
    </span>
  ) : (
    <div ref={ref as React.RefObject<HTMLDivElement>} className={base}>
      {children}
    </div>
  );
}
