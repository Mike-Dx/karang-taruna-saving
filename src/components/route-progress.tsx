"use client";

import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";

/** How far the bar creeps while we wait — never 100%, that's reserved for "done". */
const CEILING = 0.9;
/** Fraction of the remaining distance covered on each tick. */
const EASE = 0.12;
const TICK_MS = 150;
/** Give up and hide if a navigation never resolves (nav cancelled, download, …). */
const STALL_MS = 10_000;

/**
 * Thin progress bar pinned to the top of the viewport during client-side
 * navigation.
 *
 * The App Router exposes no router events, so we start on a qualifying link
 * click (or back/forward) and finish when `usePathname` reports the new route.
 * Nothing here navigates to a query string, so pathname alone is a reliable
 * completion signal — and it keeps us out of `useSearchParams`, which would
 * drag a Suspense boundary along with it.
 */
export function RouteProgress() {
  const pathname = usePathname();
  const [progress, setProgress] = useState(0);
  const [visible, setVisible] = useState(false);
  const running = useRef(false);

  const start = useCallback(() => {
    if (running.current) return;
    running.current = true;
    setProgress(0.1);
    setVisible(true);
  }, []);

  // Creep toward CEILING while a navigation is in flight.
  useEffect(() => {
    if (!visible || !running.current) return;

    const tick = setInterval(() => {
      setProgress((p) => p + (CEILING - p) * EASE);
    }, TICK_MS);
    const stall = setTimeout(() => {
      running.current = false;
      setVisible(false);
    }, STALL_MS);

    return () => {
      clearInterval(tick);
      clearTimeout(stall);
    };
  }, [visible]);

  // The route landed: fill, then fade out.
  useEffect(() => {
    if (!running.current) return;
    running.current = false;
    setProgress(1);

    const hide = setTimeout(() => setVisible(false), 250);
    return () => clearTimeout(hide);
  }, [pathname]);

  useEffect(() => {
    function onClick(event: MouseEvent) {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }

      const anchor = (event.target as Element | null)?.closest?.("a");
      if (!anchor || !anchor.getAttribute("href")) return;
      if (anchor.hasAttribute("download")) return;
      if (anchor.target && anchor.target !== "_self") return;

      const url = new URL(anchor.href, window.location.href);
      // External links leave the app; same-path links (and bare hashes) don't
      // re-render a route, so neither would ever resolve the bar.
      if (url.origin !== window.location.origin) return;
      if (url.pathname === window.location.pathname) return;

      start();
    }

    document.addEventListener("click", onClick, { capture: true });
    window.addEventListener("popstate", start);
    return () => {
      document.removeEventListener("click", onClick, { capture: true });
      window.removeEventListener("popstate", start);
    };
  }, [start]);

  if (!visible) return null;

  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-x-0 top-0 z-50 h-[3px]"
    >
      <div
        className="h-full origin-left bg-gradient-to-r from-pine-bright to-brass shadow-[0_0_8px_rgba(23,163,127,0.55)] transition-[transform,opacity] duration-200 ease-out"
        style={{
          transform: `scaleX(${progress})`,
          opacity: progress === 1 ? 0 : 1,
        }}
      />
    </div>
  );
}
