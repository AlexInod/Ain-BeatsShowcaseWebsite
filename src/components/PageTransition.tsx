"use client";

import { useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";

const LEAVE_MS = 460;

// Instead of jumping straight to the next page, the current one switches off like a CRT screen
// (it squeezes into a bright line and goes dark), then the router moves on and the next page
// plays its own entrance. Applies to every internal link; external links, new tabs and
// modifier-clicks behave as usual. Skipped under prefers-reduced-motion.
export function PageTransition() {
  const router = useRouter();
  const pathname = usePathname();
  // The pending move to the next page, shared so any page change (including Back) can call it off.
  const timer = useRef<number | undefined>(undefined);

  // A new page is in, by a link or by the browser's Back/Forward: drop any pending move and turn
  // the screen back on.
  useEffect(() => {
    window.clearTimeout(timer.current);
    document.documentElement.classList.remove("leaving");
  }, [pathname]);

  useEffect(() => {
    const onPop = () => {
      window.clearTimeout(timer.current);
      document.documentElement.classList.remove("leaving");
    };

    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a || a.target === "_blank" || a.hasAttribute("download")) return;
      // Links that run their own exit (the Beats and Loops cards) opt out.
      if (a.closest("[data-own-transition]")) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin) return;
      if (url.pathname === location.pathname) return;

      e.preventDefault();
      const href = url.pathname + url.search + url.hash;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        router.push(href);
        return;
      }

      // Collapse towards the middle of what is on screen, not the middle of the whole page.
      const main = document.querySelector("main");
      if (main) {
        const top = main.getBoundingClientRect().top;
        main.style.setProperty("--crt-origin", `${window.innerHeight / 2 - top}px`);
      }
      document.documentElement.classList.add("leaving");
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => router.push(href), LEAVE_MS);
    };

    document.addEventListener("click", onClick, true);
    window.addEventListener("popstate", onPop);
    return () => {
      document.removeEventListener("click", onClick, true);
      window.removeEventListener("popstate", onPop);
      window.clearTimeout(timer.current);
    };
  }, [router]);

  return null;
}
