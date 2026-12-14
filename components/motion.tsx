"use client";
/**
 * Motion (formerly Framer Motion) helpers for the storefront.
 * LazyMotion + `m` keeps the bundle small (domAnimation feature set only).
 * MotionConfig reducedMotion="user" turns transforms off for people who ask
 * their OS for reduced motion; opacity fades still run, briefly.
 */
import { Children, cloneElement, isValidElement, useEffect } from "react";
import { LazyMotion, MotionConfig, domAnimation, m, type Variants } from "motion/react";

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
