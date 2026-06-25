"use client";
import { useEffect, useRef } from "react";

export function useReveal(options) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("is-visible");
            const children = e.target.querySelectorAll("[data-stagger]");
            children.forEach((child, idx) => {
              child.style.transitionDelay = `${idx * 80}ms`;
              child.classList.add("is-visible");
            });
            io.unobserve(e.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: "0px 0px -50px 0px", ...options }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return ref;
}
