"use client";

import React, { useEffect, useMemo, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { MorphSVGPlugin } from "gsap/MorphSVGPlugin";
import { initElementorMotionFx } from "@/lib/motionFx";

gsap.registerPlugin(ScrollTrigger, MorphSVGPlugin);

export interface SubpageData {
  slug: string;
  kind: "treatment" | "post";
  title: string;
  description: string;
  templateType: string;
  templateId: string;
  html: string;
  css: string;
}

export function SubpageClient({ data }: { data: SubpageData }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const markup = useMemo(() => ({ __html: data.html }), [data.html]);
  const scopedCss = useMemo(() => `@layer components {\n${data.css}\n}`, [data.css]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    ScrollTrigger.config({ ignoreMobileResize: true });
    const cleanups: Array<() => void> = [];

    const ctx = gsap.context(() => {
      // ================================================================
      // 1. EXACT HALO SVG MORPH (#ud-exact-halo-morph-section)
      //    Square -> Circle -> Halo (+ visible gold border) -> Square
      // ================================================================
      const morphSection = root.querySelector<HTMLElement>("#ud-exact-halo-morph-section");
      const morphPath = root.querySelector<SVGPathElement>("#ud-morphing-clip-path");
      const visibleBorder = root.querySelector<SVGPathElement>("#ud-visible-morph-border");
      const squarePath = root.querySelector<SVGPathElement>("#ud-target-square");
      const circlePath = root.querySelector<SVGPathElement>("#ud-target-circle");
      const haloPath = root.querySelector<SVGPathElement>("#ud-target-halo");
      const image = root.querySelector<SVGImageElement>(".ud-exact-halo-image");

      if (morphSection && morphPath && visibleBorder && squarePath && circlePath && haloPath && image) {
        image.setAttribute("preserveAspectRatio", "xMidYMid slice");
        let hasStarted = false;

        const createExactHaloMorph = () => {
          gsap.killTweensOf([morphPath, visibleBorder, image]);
          gsap.set([morphPath, visibleBorder], {
            morphSVG: { shape: squarePath, shapeIndex: "auto", map: "complexity" },
            scale: 1,
            svgOrigin: "350 350",
            force3D: true,
          });
          gsap.set(visibleBorder, { opacity: 0 });
          gsap.set(image, { clearProps: "transform" });

          const tl = gsap.timeline({ repeat: -1, defaults: { ease: "power4.inOut" } });
          tl.to([morphPath, visibleBorder], { scale: 1, duration: 0.8, ease: "none" });
          tl.to([morphPath, visibleBorder], {
            morphSVG: { shape: circlePath, shapeIndex: "auto", map: "complexity" },
            duration: 1.35,
            ease: "power4.inOut",
          });
          tl.to([morphPath, visibleBorder], { scale: 1, duration: 0.8, ease: "none" });
          tl.to([morphPath, visibleBorder], {
            morphSVG: { shape: haloPath, shapeIndex: "auto", map: "complexity" },
            duration: 1.65,
            ease: "expo.inOut",
          });
          tl.to(visibleBorder, { opacity: 1, duration: 1.65, ease: "expo.inOut" }, "<");
          tl.to([morphPath, visibleBorder], { scale: 1, duration: 0.8, ease: "none" });
          tl.to([morphPath, visibleBorder], {
            morphSVG: { shape: squarePath, shapeIndex: "auto", map: "complexity" },
            duration: 1.65,
            ease: "expo.inOut",
          });
          tl.to(visibleBorder, { opacity: 0, duration: 1.65, ease: "expo.inOut" }, "<");
        };

        const startMorphOnceVisible = () => {
          if (hasStarted) return;
          hasStarted = true;
          createExactHaloMorph();
        };

        if ("IntersectionObserver" in window) {
          const io = new IntersectionObserver(
            (entries) => {
              entries.forEach((entry) => {
                if (entry.isIntersecting) {
                  startMorphOnceVisible();
                  io.unobserve(morphSection);
                }
              });
            },
            { threshold: 0.25 }
          );
          io.observe(morphSection);
          cleanups.push(() => io.disconnect());
        } else {
          startMorphOnceVisible();
        }
      }

      // ================================================================
      // 2. ROTATING RADIAL PROCESS WHEEL (#h32-custom-process)
      // ================================================================
      const processRoot = root.querySelector<HTMLElement>("#h32-custom-process");
      if (processRoot) {
        const mm = gsap.matchMedia();
        mm.add("(min-width: 993px) and (prefers-reduced-motion: no-preference)", () => {
          const pinArea = processRoot.querySelector<HTMLElement>(".h32-pin-area");
          const wheel = processRoot.querySelector<HTMLElement>(".h32-wheel");
          const nodes = gsap.utils.toArray<HTMLElement>(processRoot.querySelectorAll(".h32-node"));
          if (!pinArea || !wheel || !nodes.length) return;

          const radius = 400;
          const angleStep = nodes.length <= 4 ? 36 : 30;
          const last = nodes.length - 1;

          // Check whether this page's CSS already offsets .h32-node-inner via `left: var(--h32-r)`
          const firstInner = nodes[0]?.querySelector<HTMLElement>(".h32-node-inner");
          const cssLeftOffset = firstInner ? parseFloat(getComputedStyle(firstInner).left) || 0 : 0;
          const needsJsRadius = cssLeftOffset < 20;

          nodes.forEach((node, i) => {
            gsap.set(node, { rotation: i * angleStep, force3D: true });
            const inner = node.querySelector<HTMLElement>(".h32-node-inner");
            if (inner) {
              gsap.set(inner, {
                x: needsJsRadius ? radius : 0,
                yPercent: -50,
                transformOrigin: "0% 50%",
                opacity: 0.15,
                scale: 0.9,
                force3D: true,
              });
            }
          });

          let active = -1;
          const setActive = (index: number, instant = false) => {
            if (index === active) return;
            active = index;
            const d = instant ? 0 : 0.3;
            nodes.forEach((node, i) => {
              const on = i === index;
              const inner = node.querySelector<HTMLElement>(".h32-node-inner");
              const line = node.querySelector<HTMLElement>(".h32-step-line");
              const dot = node.querySelector<HTMLElement>(".h32-dot");
              if (inner) {
                gsap.to(inner, {
                  opacity: on ? 1 : 0.15,
                  scale: on ? 1 : 0.9,
                  duration: d,
                  overwrite: "auto",
                  force3D: true,
                });
              }
              if (line) gsap.to(line, { width: on ? 60 : 0, duration: d, overwrite: "auto" });
              if (dot) gsap.to(dot, { scale: on ? 1.5 : 1, duration: d, overwrite: "auto", force3D: true });
            });
          };

          setActive(0, true);

          gsap.to(wheel, {
            rotation: -last * angleStep,
            ease: "none",
            force3D: true,
            onUpdate() {
              setActive(Math.round(this.progress() * last));
            },
            scrollTrigger: {
              trigger: processRoot,
              start: "top top",
              end: "bottom bottom",
              pin: pinArea,
              pinSpacing: false,
              scrub: 0.65,
              invalidateOnRefresh: true,
            },
          });
        });
        cleanups.push(() => mm.revert());
      }
    }, root);

    // ================================================================
    // 3. ELEMENTOR MOTION FX (scroll parallax translateY)
    // ================================================================
    cleanups.push(initElementorMotionFx(root));

    // ================================================================
    // 4. FAQ ACCORDION SINGLE-OPEN BEHAVIOR (.e-n-accordion)
    // ================================================================
    root.querySelectorAll<HTMLElement>(".e-n-accordion").forEach((acc) => {
      const detailsList = Array.from(acc.querySelectorAll<HTMLDetailsElement>("details.e-n-accordion-item"));
      detailsList.forEach((det) => {
        const onToggle = () => {
          if (det.open) {
            detailsList.forEach((other) => {
              if (other !== det && other.open) other.open = false;
            });
          }
        };
        det.addEventListener("toggle", onToggle);
        cleanups.push(() => det.removeEventListener("toggle", onToggle));
      });
    });

    const refreshTimer = setTimeout(() => {
      ScrollTrigger.sort();
      ScrollTrigger.refresh();
    }, 180);

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        ScrollTrigger.sort();
        ScrollTrigger.refresh();
      });
    }

    return () => {
      clearTimeout(refreshTimer);
      cleanups.forEach((fn) => fn());
      ctx.revert();
    };
  }, [data.slug]);

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: scopedCss }} />
      <div ref={rootRef} suppressHydrationWarning dangerouslySetInnerHTML={markup} />
    </>
  );
}
