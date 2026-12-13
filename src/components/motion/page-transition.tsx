"use client";

import { useEffect, useState, type ReactNode } from "react";
import { m, useReducedMotion } from "motion/react";
import { usePathname } from "next/navigation";
import { fade, pageVariants } from "@/lib/motion";

/** Reduced motion: opacity only, but still clear the offset the server may have rendered. */
const reducedVariants = {
  initial: { opacity: 0 },
  enter: { opacity: 1, y: 0, transition: fade },
};

/**
 * Page transitions: each new route fades in with a 4px rise in 180ms; the
 * first page load shows at once. Enter only, and with no AnimatePresence: an
 * exit animation needs the old router context frozen, and holding the old page
 * while the new one streams in could leave an action pressed early on the new
 * page waiting forever ("Add to my list" stayed disabled in the e2e tests).
 */
export function PageTransition({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const reduce = useReducedMotion();
  // No entrance on the first page load; every later route change remounts the wrapper and fades in.
  const [loaded, setLoaded] = useState(false);
  useEffect(() => setLoaded(true), []);
  return (
    <m.div key={pathname} variants={reduce ? reducedVariants : pageVariants} initial={loaded ? "initial" : false} animate="enter" className="flex flex-1 flex-col">
      {children}
    </m.div>
  );
}
