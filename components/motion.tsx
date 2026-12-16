"use client";
/**
 * Motion (formerly Framer Motion) helpers for the storefront.
 * LazyMotion + `m` keeps the bundle small (domAnimation feature set only).
 * MotionConfig reducedMotion="user" turns transforms off for people who ask
 * their OS for reduced motion; opacity fades still run, briefly.
 */
import { Children, cloneElement, isValidElement, useEffect, useRef, useState } from "react";
import { LazyMotion, MotionConfig, domAnimation, m, useInView, useReducedMotion, useScroll, useSpring, useTransform, type Variants } from "motion/react";

const ease = [0.22, 1, 0.36, 1] as const;

export function MotionProvider({ children }: { children: React.ReactNode }) {
  return (
    <LazyMotion features={domAnimation} strict>
      <MotionConfig reducedMotion="user" transition={{ duration: 0.5, ease }}>
        {children}
      </MotionConfig>
    </LazyMotion>
  );
}

/**
 * Fades the page in on client-side navigations (used by app/(shop)/template.tsx).
 * The first page load is not animated, so server-rendered HTML is visible at once
 * (no blank page while JavaScript loads, no hit to Largest Contentful Paint).
 */
let firstLoad = true;
export function PageFade({ children }: { children: React.ReactNode }) {
  const animateIn = !firstLoad;
  useEffect(() => { firstLoad = false; }, []);
  return (
    <m.div initial={animateIn ? { opacity: 0, y: 8 } : false} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, ease }}>
      {children}
    </m.div>
  );
}

/**
 * Hero copy rises in on first load. Done in CSS (see .hero-rise in globals.css) rather
 * than JS so it starts before hydration and never leaves the headline hidden.
 */
export function HeroStagger({ children, className }: { children: React.ReactNode; className?: string }) {
  let i = 0;
  return (
    <div className={className}>
      {Children.map(children, (c) => (isValidElement<{ style?: React.CSSProperties }>(c) ? cloneElement(c, { style: { ...c.props.style, ["--i" as string]: i++ } }) : c))}
    </div>
  );
}
export function HeroItem({ children, className, style }: { children: React.ReactNode; className?: string; style?: React.CSSProperties }) {
  return <div className={`hero-rise ${className ?? ""}`} style={style}>{children}</div>;
}

/** Slow drift for the hero's background glow. Purely decorative. */
export function HeroGlow({ className }: { className?: string }) {
  return (
    <m.div
      aria-hidden
      className={className}
      animate={{ scale: [1, 1.06, 1], x: [0, -18, 0] }}
      transition={{ duration: 18, ease: "easeInOut", repeat: Infinity }}
    />
  );
}

/** Reveals a section when it scrolls into view (once). */
export function Reveal({ children, className, delay = 0, theme }: { children: React.ReactNode; className?: string; delay?: number; theme?: "dark" | "light" }) {
  return (
    <m.div
      className={className}
      data-theme={theme}
      initial={{ opacity: 0, y: 32 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.6, ease, delay }}
    >
      {children}
    </m.div>
  );
}

/** A grid whose items stagger in when the grid scrolls into view. */
const gridParent: Variants = { hidden: {}, show: { transition: { staggerChildren: 0.06 } } };
const gridChild: Variants = { hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0, transition: { duration: 0.45, ease } } };

export function StaggerGrid({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <m.div className={className} variants={gridParent} initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.1 }}>
      {children}
    </m.div>
  );
}
export function StaggerItem({ children, className }: { children: React.ReactNode; className?: string }) {
  return <m.div className={className} variants={gridChild}>{children}</m.div>;
}

/** Card hover: a small lift with a spring, plus a press-down on tap. */
export function Lift({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <m.div
      className={className}
      whileHover={{ y: -4 }}
      whileTap={{ scale: 0.98 }}
      transition={{ type: "spring", stiffness: 380, damping: 26 }}
    >
      {children}
    </m.div>
  );
}

/**
 * For long product grids: each card fades up as it scrolls into view, with a small
 * delay by column so a row ripples left to right. Stays fast however long the list is.
 */
export function CardIn({ children, index = 0, className }: { children: React.ReactNode; index?: number; className?: string }) {
  return (
    <m.div
      className={className}
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.45, ease, delay: (index % 4) * 0.06 }}
    >
      {children}
    </m.div>
  );
}

/** Thin accent bar along the top of the window that fills as the page scrolls. */
export function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 140, damping: 30, mass: 0.3 });
  return <m.div aria-hidden style={{ scaleX }} className="scroll-progress" />;
}

/**
 * Sticky header wrapper: tucks away when scrolling down, slides back when scrolling up,
 * and gains a solid backdrop once the page has moved. State lives in data attributes; CSS does the look.
 */
export function HeaderShell({ children, className }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let last = window.scrollY;
    let raf = 0;
    const tick = () => {
      raf = 0;
      const y = window.scrollY;
      el.dataset.scrolled = y > 8 ? "true" : "false";
      // only hide once well past the top, and never while something in the header has focus
      const hide = y > 320 && y > last + 4 && !el.contains(document.activeElement);
      if (hide) el.dataset.hidden = "true";
      else if (y < last - 4 || y < 320) el.dataset.hidden = "false";
      last = y;
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(tick); };
    tick();
    window.addEventListener("scroll", on, { passive: true });
    return () => { window.removeEventListener("scroll", on); if (raf) cancelAnimationFrame(raf); };
  }, []);
  return <header ref={ref} className={`site-header ${className ?? ""}`}>{children}</header>;
}

/**
 * Heading whose words slide up out of a mask when it scrolls into view.
 * Server-rendered text stays in the HTML (readable before JavaScript and by search engines).
 */
const wordsParent: Variants = { hidden: {}, show: { transition: { staggerChildren: 0.07 } } };
const wordChild: Variants = { hidden: { y: "105%" }, show: { y: "0%", transition: { duration: 0.8, ease } } };
export function WordsReveal({ text, as = "h2", className }: { text: string; as?: "h1" | "h2" | "h3"; className?: string }) {
  const Tag = m[as];
  const words = text.split(" ");
  return (
    <Tag className={className} variants={wordsParent} initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.4 }}>
      <span className="sr-only">{text}</span>
      {words.map((w, i) => (
        <span key={i} aria-hidden className="inline-block overflow-hidden pb-[.08em] pr-[.12em] align-bottom -mb-[.08em]">
          <m.span className="inline-block" variants={wordChild}>{w}</m.span>
        </span>
      ))}
    </Tag>
  );
}

/** Counts up from zero the first time it is seen. Shows the real number before JavaScript runs. */
export function CountUp({ to, className }: { to: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.6 });
  const reduce = useReducedMotion();
  const [n, setN] = useState(to);
  useEffect(() => {
    if (!inView || reduce) return;
    const start = performance.now();
    const dur = 1400;
    let raf = requestAnimationFrame(function step(now) {
      const p = Math.min(1, (now - start) / dur);
      setN(Math.round(to * (1 - Math.pow(1 - p, 4))));
      if (p < 1) raf = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(raf);
  }, [inView, reduce, to]);
  return <span ref={ref} className={className}>{n}</span>;
}

/** A soft light that follows the pointer across a dark panel (CSS vars --mx/--my; see .spotlight). */
export function Spotlight({ children, className, theme }: { children: React.ReactNode; className?: string; theme?: "dark" | "light" }) {
  const ref = useRef<HTMLDivElement>(null);
  const move = (e: React.PointerEvent) => {
    const el = ref.current;
    if (!el || e.pointerType !== "mouse") return;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${e.clientX - r.left}px`);
    el.style.setProperty("--my", `${e.clientY - r.top}px`);
  };
  return (
    <m.div ref={ref} onPointerMove={move} data-theme={theme} className={`spotlight ${className ?? ""}`}
      initial={{ opacity: 0, y: 32 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.2 }} transition={{ duration: 0.6, ease }}>
      {children}
    </m.div>
  );
}

/** Picture that wipes in from the bottom as it scrolls into view, then drifts gently with scroll. */
export function ImageReveal({ src, className, imgClassName }: { src: string; className?: string; imgClassName?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const seen = useInView(ref, { once: true, amount: 0.25 });
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], reduce ? ["0%", "0%"] : ["-6%", "6%"]);
  return (
    <div ref={ref} className={`overflow-hidden ${className ?? ""}`} aria-hidden>
      <m.div className="h-full w-full" initial={false} animate={{ clipPath: seen || reduce ? "inset(0% 0% 0% 0%)" : "inset(100% 0% 0% 0%)" }} transition={{ duration: 1.1, ease }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <m.img src={src} alt="" loading="lazy" style={{ y }} className={`h-[112%] w-full -translate-y-[6%] object-cover ${imgClassName ?? ""}`} />
      </m.div>
    </div>
  );
}
