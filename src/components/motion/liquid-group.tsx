"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type HTMLAttributes, type ReactNode } from "react";
import { cn } from "@/lib/utils";

interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

/**
 * A highlight behind the active item of a group (tabs, nav, segmented
 * controls). Items mark themselves with `data-liquid-key`; the highlight
 * follows `activeKey` with a short, plain ease. Reduced motion: it snaps.
 */
export function LiquidGroup({
  activeKey,
  as = "div",
  indicatorClassName,
  className,
  children,
  ...rest
}: {
  activeKey: string | null | undefined;
  as?: "div" | "ul" | "nav";
  /** Look of the highlight: colour, radius, border, shadow. */
  indicatorClassName?: string;
  className?: string;
  children: ReactNode;
} & Omit<HTMLAttributes<HTMLElement>, "children" | "className">) {
  const Root = as as "div";
  const ref = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState<Box | null>(null);
  const [ready, setReady] = useState(false);

  const measure = useCallback(() => {
    const root = ref.current;
    if (!root || activeKey == null) return setBox(null);
    const el = Array.from(root.querySelectorAll<HTMLElement>("[data-liquid-key]")).find((n) => n.dataset.liquidKey === activeKey);
    if (!el) return setBox(null);
    const r = el.getBoundingClientRect();
    const rr = root.getBoundingClientRect();
    const next = { x: r.left - rr.left + root.scrollLeft, y: r.top - rr.top + root.scrollTop, w: r.width, h: r.height };
    setBox((prev) => (prev && prev.x === next.x && prev.y === next.y && prev.w === next.w && prev.h === next.h ? prev : next));
  }, [activeKey]);

  useLayoutEffect(() => {
    measure();
  }, [measure]);

  // Enable the transition only after the first placement, so it never slides in from 0,0.
  useEffect(() => {
    if (box && !ready) requestAnimationFrame(() => setReady(true));
  }, [box, ready]);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const ro = new ResizeObserver(() => measure());
    ro.observe(root);
    window.addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [measure]);

  return (
    <Root ref={ref as React.Ref<HTMLDivElement>} className={cn("relative", className)} {...rest}>
      {box && (
        <div
          aria-hidden
          className={cn("pointer-events-none absolute top-0 left-0", ready && "transition-[transform,width,height] duration-200 ease-out motion-reduce:transition-none", indicatorClassName)}
          style={{ transform: `translate(${box.x}px, ${box.y}px)`, width: box.w, height: box.h }}
        />
      )}
      {children}
    </Root>
  );
}
