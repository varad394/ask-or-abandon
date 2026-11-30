"use client";
import { useEffect, useRef, type ReactNode } from "react";

/**
 * Fades its children in when they scroll into view, and starts any CSS
 * animations keyed on [data-shown] (bars, counters). Without JS, or with
 * reduced motion, content is simply visible (see globals.css).
 */
export function Reveal(props: { children: ReactNode; className?: string; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          el.dataset.shown = "true";
          io.disconnect();
        }
      },
      { threshold: 0.15, rootMargin: "0px 0px -40px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      data-reveal=""
      className={props.className}
      style={props.delay ? { transitionDelay: `${props.delay}ms` } : undefined}
    >
      {props.children}
    </div>
  );
}
