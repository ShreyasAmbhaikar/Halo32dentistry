"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import pagesMarkup from "@/data/pages-markup.json";
import "@/styles/home.css";

gsap.registerPlugin(ScrollTrigger);

export function HomeClient() {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    ScrollTrigger.config({ ignoreMobileResize: true });

    const cleanups: Array<() => void> = [];
    const ctx = gsap.context(() => {
      // ================================================================
      // 1. HERO EXPAND SECTION + PROCEDURAL METALLIC GOLD CANVAS
      // ================================================================
      const heroSection = root.querySelector<HTMLElement>("#hero-expand-section");
      if (heroSection) {
        const reduceMotion =
          typeof window !== "undefined" &&
          window.matchMedia &&
          window.matchMedia("(prefers-reduced-motion: reduce)").matches;

        // 1a. GSAP ScrollTrigger mask expansion
        if (!reduceMotion) {
          const textLeft = heroSection.querySelector<HTMLElement>(".text-left");
          const textRight = heroSection.querySelector<HTMLElement>(".text-right");
          const media = heroSection.querySelector<HTMLElement>(".hero-expand-media");
          const overlay = heroSection.querySelector<HTMLElement>("#hero-expanded-overlay");
          const content = heroSection.querySelector<HTMLElement>("#hero-expanded-content");

          const endMask = () => {
            const w = heroSection.clientWidth;
            const h = heroSection.clientHeight;
            const maskH = Math.max(h, w / 2) * 3;
            return { w: Math.round(maskH * 2), h: Math.round(maskH) };
          };

          const mm = gsap.matchMedia();
          mm.add(
            {
              isDesktop: "(min-width: 1025px)",
              isStacked: "(max-width: 1024px) and (min-height: 501px)",
              isShortLandscape: "(max-width: 1024px) and (max-height: 500px)",
            },
            (matchCtx) => {
              const c = matchCtx.conditions || {};
              const tl = gsap.timeline({
                scrollTrigger: {
                  trigger: heroSection,
                  start: "top top",
                  end: c.isDesktop ? "+=800" : "+=600",
                  scrub: 1,
                  pin: true,
                  anticipatePin: 1,
                  invalidateOnRefresh: true,
                },
              });

              if (c.isStacked) {
                if (textLeft) tl.to(textLeft, { y: -120, opacity: 0, duration: 1, ease: "power2.inOut" }, 0);
                if (textRight) tl.to(textRight, { y: 120, opacity: 0, duration: 1, ease: "power2.inOut" }, 0);
              } else {
                const dist = c.isDesktop ? 400 : 200;
                if (textLeft) tl.to(textLeft, { x: -dist, opacity: 0, duration: 1, ease: "power2.inOut" }, 0);
                if (textRight) tl.to(textRight, { x: dist, opacity: 0, duration: 1, ease: "power2.inOut" }, 0);
              }

              if (media) {
                tl.to(
                  media,
                  {
                    "--mask-w": c.isDesktop ? "6000px" : () => `${endMask().w}px`,
                    "--mask-h": c.isDesktop ? "3000px" : () => `${endMask().h}px`,
                    duration: 1,
                    ease: "power2.inOut",
                  },
                  0
                );
              }
              if (overlay) {
                tl.to(overlay, { opacity: 1, duration: 0.4, ease: "power2.out" }, "-=0.4");
              }
              if (content) {
                tl.to(content, { autoAlpha: 1, y: 0, duration: 0.4, ease: "power2.out" }, "<");
              }
            }
          );
          cleanups.push(() => mm.revert());
        } else {
          heroSection.classList.add("is-static");
        }

        // 1b. Procedural metallic gold wave 2D canvas (exact 9 keyframes, 30s smoothstep cycle)
        const canvas = heroSection.querySelector<HTMLCanvasElement>("#hero-gold-canvas");
        const ctx2d = canvas?.getContext("2d", { alpha: false });
        if (canvas && ctx2d) {
          const W = 240;
          const H = 135;
          canvas.width = W;
          canvas.height = H;

          const K = [
            { t: 0, b: [0.55, 0.45, 0.6, 0.13, -32, 0.7], s: [0.28, 0.12, 0.55, 0.2, 0.9], g: [0.85, 0.55] },
            { t: 4, b: [0.52, 0.45, 0.62, 0.14, -32, 0.8], s: [0.28, 0.14, 0.55, 0.2, 0.9], g: [0.95, 0.5] },
            { t: 8, b: [0.49, 0.44, 0.62, 0.15, -33, 0.9], s: [0.26, 0.16, 0.55, 0.21, 0.92], g: [0.8, 0.45] },
            { t: 12, b: [0.49, 0.45, 0.6, 0.18, -33, 1.0], s: [0.24, 0.2, 0.52, 0.22, 0.92], g: [0.55, 0.4] },
            { t: 16, b: [0.51, 0.47, 0.55, 0.24, -32, 1.1], s: [0.2, 0.28, 0.48, 0.25, 0.92], g: [0.35, 0.35] },
            { t: 20, b: [0.58, 0.46, 0.48, 0.28, -35, 1.15], s: [0.16, 0.38, 0.45, 0.3, 0.9], g: [0.3, 0.3] },
            { t: 24, b: [0.66, 0.46, 0.3, 0.26, -22, 1.05], s: [0.22, 0.48, 0.45, 0.34, 0.92], g: [0.45, 0.2] },
            { t: 28, b: [0.7, 0.5, 0.18, 0.18, -10, 0.65], s: [0.36, 0.46, 0.5, 0.38, 0.95], g: [0.5, 0.3] },
            { t: 30, b: [0.55, 0.45, 0.6, 0.13, -32, 0.7], s: [0.28, 0.12, 0.55, 0.2, 0.9], g: [0.85, 0.55] },
          ];
          const DUR = 30;
          const mix = (a: number[], b: number[], p: number) => a.map((v, i) => v + (b[i] - v) * p);
          const frameAt = (tInput: number) => {
            const t = tInput % DUR;
            let idx = 0;
            for (let i = 0; i < K.length - 1; i++) {
              idx = i;
              if (t <= K[i + 1].t) break;
            }
            const a = K[idx];
            const b = K[idx + 1];
            let p = (t - a.t) / (b.t - a.t);
            p = p * p * (3 - 2 * p);
            return { b: mix(a.b, b.b, p), s: mix(a.s, b.s, p), g: mix(a.g, b.g, p) };
          };

          const blob = (
            x: number,
            y: number,
            rx: number,
            ry: number,
            ang: number,
            strength: number,
            stops: Array<[number, string]>
          ) => {
            ctx2d.save();
            ctx2d.translate(x * W, y * H);
            ctx2d.rotate((ang * Math.PI) / 180);
            ctx2d.scale(rx * W, ry * W);
            const g = ctx2d.createRadialGradient(0, 0, 0, 0, 0, 1);
            for (const [offset, color] of stops) g.addColorStop(offset, color);
            ctx2d.globalAlpha = Math.max(0, Math.min(1, strength));
            ctx2d.fillStyle = g;
            ctx2d.beginPath();
            ctx2d.arc(0, 0, 1, 0, Math.PI * 2);
            ctx2d.fill();
            ctx2d.restore();
          };

          const LIGHT: Array<[number, string]> = [
            [0, "rgba(255,232,155,1)"],
            [0.35, "rgba(246,196,106,.9)"],
            [0.7, "rgba(206,142,58,.45)"],
            [1, "rgba(170,105,40,0)"],
          ];
          const WARM: Array<[number, string]> = [
            [0, "rgba(250,205,125,1)"],
            [0.5, "rgba(215,160,85,.5)"],
            [1, "rgba(190,130,60,0)"],
          ];
          const SHADE: Array<[number, string]> = [
            [0, "rgba(40,20,5,.92)"],
            [0.55, "rgba(50,27,7,.5)"],
            [1, "rgba(60,35,10,0)"],
          ];

          const draw = (t: number) => {
            const f = frameAt(t);
            const b = f.b;
            const s = f.s;
            ctx2d.globalAlpha = 1;
            ctx2d.fillStyle = "#6e4216";
            ctx2d.fillRect(0, 0, W, H);
            blob(s[0], s[1], s[2], s[3], -30, s[4], SHADE);
            blob(0.82, 0.92, 0.5, 0.17, -30, 0.7, SHADE);
            blob(1.0, 0.0, 0.32, 0.24, -30, f.g[0], WARM);
            blob(0.08, 0.98, 0.3, 0.2, -30, f.g[1], WARM);
            blob(b[0], b[1], b[2], b[3], b[4], b[5], LIGHT);
          };

          const ph = heroSection.querySelector<HTMLElement>("#hero-bg-placeholder");
          const hidePlaceholder = () => ph?.classList.add("is-hidden");

          if (reduceMotion) {
            draw(8);
            hidePlaceholder();
          } else {
            let start: number | null = null;
            let running = false;
            let visible = true;
            let lastDraw = 0;
            let raf = 0;

            const loop = (now: number) => {
              raf = 0;
              if (!running) return;
              if (start === null) start = now;
              if (now - lastDraw >= 33) {
                lastDraw = now;
                draw((now - start) / 1000);
              }
              raf = requestAnimationFrame(loop);
            };

            const update = () => {
              const shouldRun = visible && !document.hidden;
              if (shouldRun && !running) {
                running = true;
                if (start !== null) start = performance.now() - (lastDraw - start);
                if (!raf) raf = requestAnimationFrame(loop);
              } else if (!shouldRun && running) {
                running = false;
              }
            };

            draw(0);
            hidePlaceholder();

            let io: IntersectionObserver | null = null;
            if ("IntersectionObserver" in window) {
              io = new IntersectionObserver((entries) => {
                visible = entries[0]?.isIntersecting ?? true;
                update();
              });
              io.observe(heroSection);
            }
            document.addEventListener("visibilitychange", update);
            update();

            cleanups.push(() => {
              running = false;
              if (raf) cancelAnimationFrame(raf);
              io?.disconnect();
              document.removeEventListener("visibilitychange", update);
            });
          }
        }
      }

      // ================================================================
      // 2. CIRCULAR ARC SERVICES CAROUSEL (.gsap-circular-arc-section)
      // ================================================================
      const arcSection = root.querySelector<HTMLElement>(".gsap-circular-arc-section");
      if (arcSection) {
        const container = arcSection.querySelector<HTMLElement>(".carousel-container");
        const cards = gsap.utils.toArray<HTMLElement>(arcSection.querySelectorAll(".carousel-card"));

        if (container && cards.length) {
          let cardData: Array<{ element: HTMLElement; centerX: number }> = [];

          const updateCircularArc = () => {
            const windowCenter = window.innerWidth / 2;
            const containerLeft = container.getBoundingClientRect().left;
            const circleRadius = Math.max(window.innerWidth * 1.5, 1500);
            cardData.forEach((data) => {
              const cardCenter = containerLeft + data.centerX;
              const distance = cardCenter - windowCenter;
              const safeDistance = Math.max(-circleRadius + 1, Math.min(circleRadius - 1, distance));
              const angleRadians = Math.asin(safeDistance / circleRadius);
              const rotationAngle = angleRadians * (180 / Math.PI);
              const yDrop = circleRadius - circleRadius * Math.cos(angleRadians);
              gsap.set(data.element, {
                rotation: rotationAngle,
                y: yDrop,
                force3D: true,
              });
            });
          };

          const initCards = () => {
            gsap.set(cards, { clearProps: "transform" });
            cardData = cards.map((card) => ({
              element: card,
              centerX: card.offsetLeft + card.offsetWidth / 2,
            }));
            updateCircularArc();
          };

          initCards();

          const getTotalScrollAmount = () => Math.max(0, container.scrollWidth - window.innerWidth);

          gsap.to(container, {
            x: () => -getTotalScrollAmount(),
            ease: "none",
            scrollTrigger: {
              trigger: arcSection,
              start: "center center",
              end: () => `+=${getTotalScrollAmount()}`,
              pin: true,
              scrub: 1,
              anticipatePin: 1,
              invalidateOnRefresh: true,
            },
            onUpdate: updateCircularArc,
          });

          const onRefresh = () => updateCircularArc();
          ScrollTrigger.addEventListener("refresh", onRefresh);

          let lastWidth = window.innerWidth;
          let resizeTimer: ReturnType<typeof setTimeout> | null = null;
          const onResize = () => {
            if (resizeTimer) clearTimeout(resizeTimer);
            resizeTimer = setTimeout(() => {
              if (window.innerWidth === lastWidth) return;
              lastWidth = window.innerWidth;
              initCards();
              ScrollTrigger.refresh();
            }, 150);
          };
          const onOrientation = () => {
            setTimeout(() => {
              lastWidth = window.innerWidth;
              initCards();
              ScrollTrigger.refresh();
            }, 300);
          };

          window.addEventListener("resize", onResize);
          window.addEventListener("orientationchange", onOrientation);
          cleanups.push(() => {
            ScrollTrigger.removeEventListener("refresh", onRefresh);
            window.removeEventListener("resize", onResize);
            window.removeEventListener("orientationchange", onOrientation);
            if (resizeTimer) clearTimeout(resizeTimer);
          });
        }
      }

      // ================================================================
      // 3. PINNED PROCESS SECTION (#pinned-section)
      // ================================================================
      const processSection = root.querySelector<HTMLElement>("#pinned-section");
      if (processSection) {
        const textWrap = processSection.querySelector<HTMLElement>("#animated-text");
        const thumb = processSection.querySelector<HTMLElement>("#animated-thumb");
        const trackFill = processSection.querySelector<HTMLElement>("#animated-track-fill");
        const track = processSection.querySelector<HTMLElement>("#track-wrapper");
        const items = gsap.utils.toArray<HTMLElement>(processSection.querySelectorAll(".scroll-text-item"));

        if (textWrap && thumb && trackFill && track && items.length > 1) {
          const getMoveDistance = () => {
            const firstItem = items[0];
            const lastItem = items[items.length - 1];
            const textHeight = lastItem.offsetTop - firstItem.offsetTop;
            const trackHeight = track.offsetHeight;
            return trackHeight - textHeight;
          };

          gsap.set(items, { opacity: 0 });
          gsap.set(items[0], { opacity: 1 });

          const tl = gsap.timeline({
            scrollTrigger: {
              trigger: processSection,
              start: "top top",
              end: "+=2000",
              pin: true,
              scrub: 1,
              invalidateOnRefresh: true,
            },
          });

          tl.to(textWrap, { y: () => getMoveDistance(), ease: "none", duration: 1 }, 0);
          tl.to(thumb, { top: "100%", ease: "none", duration: 1 }, 0);
          tl.to(trackFill, { height: "100%", ease: "none", duration: 1 }, 0);

          const numItems = items.length;
          const step = 1 / (numItems - 1);
          for (let i = 0; i < numItems - 1; i++) {
            tl.to(items[i], { opacity: 0, ease: "none", duration: step }, i * step);
            tl.to(items[i + 1], { opacity: 1, ease: "none", duration: step }, i * step);
          }
        }
      }

      // ================================================================
      // 4. 3D PERSPECTIVE DENTAL TESTIMONIALS (#dentalTestimonialSection)
      // ================================================================
      const dentalSection = root.querySelector<HTMLElement>("#dentalTestimonialSection");
      const dentalViewport = root.querySelector<HTMLElement>("#dentalStickyViewport");
      if (dentalSection && dentalViewport) {
        const cards = dentalSection.querySelectorAll<HTMLElement>(".dental-glass-card");
        const totalCards = cards.length;
        let currentProgress = 0;
        let targetProgress = 0;
        let rafId: number | null = null;
        let isMobile = window.innerWidth <= 768;

        const setViewportHeight = () => {
          dentalSection.style.setProperty("--dental-vh", `${window.innerHeight}px`);
        };

        const renderCards = () => {
          const startOffset = -1.25;
          const endOffset = totalCards - 1;
          const activeFloat = startOffset + currentProgress * (endOffset - startOffset);
          const horizontalSpacingVW = isMobile ? 95 : 68;

          cards.forEach((card, index) => {
            const offset = index - activeFloat;
            const translateX = offset * horizontalSpacingVW;
            const translateY = Math.pow(Math.abs(offset), 1.4) * 5.5;
            const rotateY = offset * -16;
            const rotateZ = offset * 4.5;
            const rotateX = Math.abs(offset) * 3;
            const scale = Math.max(0.86, 1 - Math.abs(offset) * 0.07);
            card.style.transform = `translate3d(calc(-50% + ${translateX}vw), calc(-50% + ${translateY}vh), 0) scale(${scale}) rotateY(${rotateY}deg) rotateZ(${rotateZ}deg) rotateX(${rotateX}deg)`;
            card.style.opacity = "1";
            card.style.zIndex = String(Math.round(100 - Math.abs(offset) * 20));
          });
        };

        const tick = () => {
          currentProgress += (targetProgress - currentProgress) * 0.09;
          if (Math.abs(targetProgress - currentProgress) < 0.0001) {
            currentProgress = targetProgress;
            renderCards();
            rafId = null;
            return;
          }
          renderCards();
          rafId = requestAnimationFrame(tick);
        };

        const startLoop = () => {
          if (rafId === null) rafId = requestAnimationFrame(tick);
        };

        const handleScrollPinning = () => {
          const rect = dentalSection.getBoundingClientRect();
          const viewHeight = window.innerHeight;
          const scrollableDistance = rect.height - viewHeight;
          if (scrollableDistance <= 0) return;

          if (rect.top <= 0 && rect.bottom >= viewHeight) {
            dentalViewport.classList.add("is-pinned");
            dentalViewport.classList.remove("is-bottom");
            targetProgress = -rect.top / scrollableDistance;
          } else if (rect.top > 0) {
            dentalViewport.classList.remove("is-pinned", "is-bottom");
            targetProgress = 0;
          } else if (rect.bottom < viewHeight) {
            dentalViewport.classList.remove("is-pinned");
            dentalViewport.classList.add("is-bottom");
            targetProgress = 1;
          }
          targetProgress = Math.max(0, Math.min(1, targetProgress));
          startLoop();
        };

        const handleResize = () => {
          isMobile = window.innerWidth <= 768;
          setViewportHeight();
          handleScrollPinning();
          renderCards();
        };

        window.addEventListener("scroll", handleScrollPinning, { passive: true });
        window.addEventListener("resize", handleResize);
        setViewportHeight();
        handleScrollPinning();
        currentProgress = targetProgress;
        renderCards();

        cleanups.push(() => {
          window.removeEventListener("scroll", handleScrollPinning);
          window.removeEventListener("resize", handleResize);
          if (rafId !== null) cancelAnimationFrame(rafId);
        });
      }

      // ================================================================
      // 5. HALO CTA SCENE TRANSITION (#halo-transition-wrapper)
      // ================================================================
      const haloWrapper = root.querySelector<HTMLElement>("#halo-transition-wrapper");
      const haloCanvas = root.querySelector<HTMLElement>("#halo-anim-canvas");
      const sceneOne = root.querySelector<HTMLElement>("#halo-scene-one");
      const sceneTwo = root.querySelector<HTMLElement>("#halo-scene-two");
      if (haloWrapper && haloCanvas && sceneOne && sceneTwo) {
        const mm = gsap.matchMedia();
        mm.add("(min-width: 768px)", () => {
          gsap.set(sceneOne, { autoAlpha: 1, filter: "blur(0px)" });
          gsap.set(sceneTwo, { autoAlpha: 0 });
          const tl = gsap.timeline({
            scrollTrigger: {
              trigger: haloCanvas,
              start: "top top",
              end: "+=150%",
              pin: true,
              scrub: 1,
              anticipatePin: 1,
              invalidateOnRefresh: true,
            },
          });
          tl.to(sceneOne, { autoAlpha: 0, filter: "blur(20px)", duration: 1, ease: "power1.inOut" }, 0).to(
            sceneTwo,
            { autoAlpha: 1, duration: 1, ease: "power1.inOut" },
            0
          );
        });

        mm.add("(max-width: 767px)", () => {
          gsap.set(sceneOne, { autoAlpha: 1, filter: "none" });
          gsap.set(sceneTwo, { autoAlpha: 0 });
          const tl = gsap.timeline({
            scrollTrigger: {
              trigger: haloCanvas,
              start: "top top",
              end: "+=120%",
              pin: true,
              anticipatePin: 0,
              scrub: 0.6,
              invalidateOnRefresh: true,
            },
          });
          tl.to(sceneOne, { autoAlpha: 0, duration: 1, ease: "power1.inOut", force3D: true }, 0).to(
            sceneTwo,
            { autoAlpha: 1, duration: 1, ease: "power1.inOut", force3D: true },
            0
          );
        });
        cleanups.push(() => mm.revert());
      }
    }, root);

    // Refresh ScrollTrigger once fonts and layout settle
    const refreshTimer = setTimeout(() => {
      ScrollTrigger.sort();
      ScrollTrigger.refresh();
    }, 150);

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        ScrollTrigger.sort();
        ScrollTrigger.refresh();
      });
    }

    const onLoad = () => {
      ScrollTrigger.sort();
      ScrollTrigger.refresh();
    };
    window.addEventListener("load", onLoad);

    return () => {
      clearTimeout(refreshTimer);
      window.removeEventListener("load", onLoad);
      cleanups.forEach((fn) => fn());
      ctx.revert();
    };
  }, []);

  return (
    <div
      ref={rootRef}
      dangerouslySetInnerHTML={{ __html: pagesMarkup.pages.home }}
    />
  );
}
