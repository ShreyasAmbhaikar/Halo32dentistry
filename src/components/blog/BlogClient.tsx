"use client";

import React, { useEffect, useMemo, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import pagesMarkup from "@/data/pages-markup.json";
import "@/styles/blog.css";

gsap.registerPlugin(ScrollTrigger);

export function BlogClient() {
  const rootRef = useRef<HTMLDivElement>(null);
  const markup = useMemo(() => ({ __html: pagesMarkup.pages.blog }), []);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const reduceMotion =
      typeof window !== "undefined" &&
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduceMotion) return;

    const ctx = gsap.context(() => {
      const cards = gsap.utils.toArray<HTMLElement>(root.querySelectorAll(".elementor-post"));
      if (!cards.length) return;
      gsap.set(cards, { opacity: 0, y: 34 });
      ScrollTrigger.batch(cards, {
        start: "top 88%",
        once: true,
        onEnter: (batch) => {
          gsap.to(batch, {
            opacity: 1,
            y: 0,
            duration: 0.7,
            ease: "power3.out",
            stagger: 0.12,
            clearProps: "transform",
          });
        },
      });
    }, root);

    return () => ctx.revert();
  }, []);

  return <div ref={rootRef} suppressHydrationWarning dangerouslySetInnerHTML={markup} />;
}
