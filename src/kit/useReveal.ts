"use client";

import { useEffect } from "react";

/**
 * Adds "is-in" to every [data-reveal] element as it scrolls into view, once, which triggers the
 * .develop / .rack / .rise transitions in cinematic.css. Also picks up elements mounted later
 * (filters, galleries). Pass something that changes per page (e.g. the pathname) to rescan.
 */
export function useReveal(rescanKey?: unknown, rootId = "main") {
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add("is-in");
            io.unobserve(e.target);
          }
        }
      },
      { rootMargin: "0px 0px -12% 0px", threshold: 0.08 },
    );
    const root = document.getElementById(rootId) ?? document.body;
    const scan = () => root.querySelectorAll("[data-reveal]:not(.is-in)").forEach((n) => io.observe(n));
    scan();
    // Rescan at most once per frame when new nodes mount.
    let pending = 0;
    const mo = new MutationObserver(() => {
      if (!pending) pending = requestAnimationFrame(() => ((pending = 0), scan()));
    });
    mo.observe(root, { childList: true, subtree: true });
    return () => {
      io.disconnect();
      mo.disconnect();
      cancelAnimationFrame(pending);
    };
  }, [rescanKey, rootId]);
}
