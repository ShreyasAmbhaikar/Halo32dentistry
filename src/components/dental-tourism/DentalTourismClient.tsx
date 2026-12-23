"use client";

import React, { useEffect, useMemo, useRef } from "react";
import pagesMarkup from "@/data/pages-markup.json";
import { initElementorMotionFx } from "@/lib/motionFx";
import "@/styles/dental-tourism.css";

const HERO_SLIDES = [
  "/images/Dental-Tourism-Images-v1-3.webp",
  "/images/Dental-Tourism-Images-v1-2.webp",
  "/images/Dental-Tourism-Images-v1-5.webp",
  "/images/Dental-Tourism-Images-v1-7.webp",
];

export function DentalTourismClient() {
  const rootRef = useRef<HTMLDivElement>(null);
  const markup = useMemo(() => ({ __html: pagesMarkup.pages["dental-tourism"] }), []);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const cleanups: Array<() => void> = [];
    const reduce =
      typeof window !== "undefined" &&
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // ================================================================
    // 1. HERO BACKGROUND SLIDESHOW (.elementor-element-1e7b4b3)
    // ================================================================
    const heroSlideHost = root.querySelector<HTMLElement>(".elementor-element-1e7b4b3");
    if (heroSlideHost) {
      heroSlideHost.style.position = "relative";
      heroSlideHost.style.overflow = "hidden";

      const bgWrap = document.createElement("div");
      bgWrap.className = "h32-hero-slideshow";
      bgWrap.setAttribute("aria-hidden", "true");
      bgWrap.style.cssText =
        "position:absolute;inset:0;z-index:0;pointer-events:none;overflow:hidden;border-radius:inherit;";

      const slideEls = HERO_SLIDES.map((src, idx) => {
        const slide = document.createElement("div");
        slide.style.cssText =
          `position:absolute;inset:0;background-image:url("${src}");background-size:cover;background-position:center;` +
          `opacity:${idx === 0 ? "1" : "0"};transition:opacity 500ms ease-in-out;will-change:transform,opacity;` +
          (!reduce && idx === 0 ? "animation:kenBurnsPanLeftSlow 8s ease-out forwards;" : "");
        bgWrap.appendChild(slide);
        return slide;
      });

      heroSlideHost.insertBefore(bgWrap, heroSlideHost.firstChild);
      // Ensure inner content sits above slideshow background
      Array.from(heroSlideHost.children).forEach((child) => {
        if (child !== bgWrap) {
          const el = child as HTMLElement;
          if (!el.style.position) el.style.position = "relative";
          if (!el.style.zIndex) el.style.zIndex = "1";
        }
      });

      let activeSlide = 0;
      const slideTimer = setInterval(() => {
        const prev = slideEls[activeSlide];
        prev.style.opacity = "0";
        activeSlide = (activeSlide + 1) % slideEls.length;
        const next = slideEls[activeSlide];
        if (!reduce) {
          next.style.animation = "none";
          void next.offsetWidth;
          next.style.animation = "kenBurnsPanLeftSlow 8s ease-out forwards";
        }
        next.style.opacity = "1";
      }, 5000);

      cleanups.push(() => {
        clearInterval(slideTimer);
        bgWrap.remove();
      });
    }

    cleanups.push(initElementorMotionFx(root));

    // ================================================================
    // 2. SPRING-PHYSICS TREATMENT CAROUSEL (.h32-tc)
    // ================================================================
    root.querySelectorAll<HTMLElement>(".h32-tc").forEach((tcRoot) => {
      const stage = tcRoot.querySelector<HTMLElement>(".tc-stage");
      const cards = Array.from(tcRoot.querySelectorAll<HTMLElement>(".tc-card"));
      const N = cards.length;
      if (!stage || !N) return;

      const parts = cards.map((c) => ({
        c,
        glow: c.querySelector<HTMLElement>(".tc-glow"),
        frame: c.querySelector<HTMLElement>(".tc-frame"),
        dim: c.querySelector<HTMLElement>(".tc-dim"),
        shade: c.querySelector<HTMLElement>(".tc-shade"),
        fade: c.querySelector<HTMLElement>(".tc-fade"),
      }));

      const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
      const AUTOPLAY = parseInt(tcRoot.dataset.autoplay || "0", 10) || 0;
      const prevBtn = tcRoot.querySelector<HTMLButtonElement>(".tc-prev");
      const nextBtn = tcRoot.querySelector<HTMLButtonElement>(".tc-next");
      const dotsWrap = tcRoot.querySelector<HTMLElement>(".tc-dots");

      let pos = clamp(parseInt(tcRoot.dataset.start || "0", 10) || 0, 0, N - 1);
      let vel = 0;
      let target = pos;
      let gapFirst = 220;
      let gapStack = 115;
      let sideScale = 0.82;
      let sideDim = 0.25;
      let K = 220;
      let C = 26;
      let M = 0.8;
      let raf = 0;
      let last = 0;
      let animating = false;
      let selected = -1;
      let revealed = -1;
      let pending = false;
      let dragging = false;
      let moved = false;
      let sx = 0;
      let sy = 0;
      let startPos = 0;
      let pid: number | null = null;
      let samples: Array<{ t: number; p: number }> = [];

      if (dotsWrap) dotsWrap.innerHTML = "";
      const dots = cards.map((_, k) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "tc-dot";
        b.setAttribute("aria-label", `Go to treatment ${k + 1}`);
        b.addEventListener("click", () => goTo(k));
        dotsWrap?.appendChild(b);
        return b;
      });

      tcRoot.querySelectorAll<HTMLImageElement>(".tc-frame img").forEach((img) => {
        img.addEventListener("dragstart", (e) => e.preventDefault());
      });

      const measure = () => {
        const cs = getComputedStyle(tcRoot);
        const num = (n: string, d: number) => {
          const v = parseFloat(cs.getPropertyValue(n));
          return isNaN(v) ? d : v;
        };
        const w = cards[0].offsetWidth || 320;
        gapFirst = w * num("--gap-first", 0.66);
        gapStack = w * num("--gap-stack", 0.34);
        sideScale = num("--side-scale", 0.82);
        sideDim = num("--side-dim", 0.25);
        K = num("--stiffness", 220);
        C = num("--damping", 26);
        M = Math.max(0.05, num("--mass", 0.8));
      };

      const offsetFor = (d: number) => {
        const ad = Math.abs(d);
        return Math.sign(d) * (gapFirst * Math.min(ad, 1) + gapStack * Math.max(ad - 1, 0));
      };

      const setSelected = (i: number) => {
        if (i === selected) return;
        selected = i;
        dots.forEach((d, k) => {
          d.classList.toggle("is-active", k === i);
          d.setAttribute("aria-current", k === i ? "true" : "false");
        });
        cards.forEach((c, k) => c.classList.toggle("is-active", k === i));
        if (prevBtn) prevBtn.disabled = i === 0;
        if (nextBtn) nextBtn.disabled = i === N - 1;
      };

      const setRevealed = (i: number) => {
        if (i === revealed) return;
        revealed = i;
        cards.forEach((c, k) => c.classList.toggle("is-revealed", k === i));
      };

      const paint = () => {
        for (let k = 0; k < N; k++) {
          const P = parts[k];
          const d = k - pos;
          const ad = Math.abs(d);
          const a = Math.max(0, 1 - ad);
          const e = a * a * (3 - 2 * a);
          const s = sideScale + (1 - sideScale) * e;
          P.c.style.transform = `translate3d(${offsetFor(d).toFixed(2)}px,0,0) scale(${s.toFixed(4)})`;
          const rank = Math.abs(k - selected);
          P.c.style.zIndex = String(rank === 0 ? 30 : Math.max(1, 20 - rank));
          P.c.style.visibility = ad > 5 ? "hidden" : "visible";
          if (P.glow) P.glow.style.opacity = e.toFixed(3);
          if (P.dim) P.dim.style.opacity = (sideDim * (1 - e)).toFixed(3);
          if (P.shade) P.shade.style.opacity = (0.3 + 0.7 * e).toFixed(3);
          if (P.fade) P.fade.style.opacity = (clamp((ad - 2) / 2, 0, 1) * 0.55).toFixed(3);
          if (P.frame) P.frame.style.borderColor = `rgba(255,255,255,${(0.35 + 0.65 * e).toFixed(3)})`;
        }
        const near = Math.round(pos);
        setSelected(dragging ? clamp(near, 0, N - 1) : target);
        const settling = Math.abs(pos - (dragging ? near : target)) < 0.18;
        setRevealed(settling ? (dragging ? clamp(near, 0, N - 1) : target) : -1);
      };

      const STEP = 1 / 240;
      const tick = (now: number) => {
        raf = 0;
        const dt = last ? Math.min(0.064, (now - last) / 1000) : 1 / 60;
        last = now;
        if (animating && !dragging) {
          let t = dt;
          while (t > 0) {
            const h = Math.min(STEP, t);
            const acc = (-K * (pos - target) - C * vel) / M;
            vel += acc * h;
            pos += vel * h;
            t -= h;
          }
          if (Math.abs(pos - target) < 0.0005 && Math.abs(vel) < 0.01) {
            pos = target;
            vel = 0;
            animating = false;
          }
        }
        paint();
        if (dragging || animating) raf = requestAnimationFrame(tick);
        else last = 0;
      };

      const kick = () => {
        if (!raf) {
          last = 0;
          raf = requestAnimationFrame(tick);
        }
      };

      const springTo = (i: number, v0?: number) => {
        target = clamp(i, 0, N - 1);
        if (typeof v0 === "number") vel = v0;
        if (reduce) {
          pos = target;
          vel = 0;
          animating = false;
          paint();
          return;
        }
        animating = true;
        paint();
        kick();
      };

      let timer: ReturnType<typeof setInterval> | null = null;
      let hovering = false;
      let visible = true;

      const stopAutoplay = () => {
        if (timer) {
          clearInterval(timer);
          timer = null;
        }
      };

      const restartAutoplay = () => {
        stopAutoplay();
        if (!AUTOPLAY || hovering || !visible || document.hidden || reduce) return;
        timer = setInterval(() => {
          springTo(Math.round(target) >= N - 1 ? 0 : Math.round(target) + 1);
        }, AUTOPLAY);
      };

      const goTo = (i: number) => {
        springTo(i);
        restartAutoplay();
      };

      const pxPerCard = () => (gapFirst + gapStack) / 2 || 200;

      const onPointerDown = (e: PointerEvent) => {
        if (e.button !== 0) return;
        pending = true;
        moved = false;
        sx = e.clientX;
        sy = e.clientY;
        pid = e.pointerId;
      };

      const onPointerMove = (e: PointerEvent) => {
        if (!pending && !dragging) return;
        const dx = e.clientX - sx;
        const dy = e.clientY - sy;
        if (pending) {
          if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return;
          if (e.pointerType !== "mouse" && Math.abs(dy) > Math.abs(dx)) {
            pending = false;
            return;
          }
          pending = false;
          dragging = true;
          moved = true;
          animating = false;
          startPos = pos;
          sx = e.clientX;
          samples = [{ t: performance.now(), p: pos }];
          if (pid !== null) {
            try {
              stage.setPointerCapture(pid);
            } catch {}
          }
          stage.classList.add("is-dragging");
          stopAutoplay();
          kick();
        }
        let p = startPos - (e.clientX - sx) / pxPerCard();
        if (p < 0) p *= 0.3;
        else if (p > N - 1) p = N - 1 + (p - (N - 1)) * 0.3;
        pos = target = p;
        const now = performance.now();
        samples.push({ t: now, p });
        while (samples.length > 2 && now - samples[0].t > 100) samples.shift();
        const a = samples[0];
        const b = samples[samples.length - 1];
        vel = (b.p - a.p) / Math.max(0.016, (b.t - a.t) / 1000);
      };

      const endDrag = () => {
        pending = false;
        if (!dragging) return;
        dragging = false;
        stage.classList.remove("is-dragging");
        const v = clamp(vel, -10, 10);
        let next = Math.round(pos + v * 0.15);
        if (next === Math.round(startPos) && Math.abs(v) > 0.8) next += v > 0 ? 1 : -1;
        springTo(next, v);
        restartAutoplay();
      };

      const onStageClickCapture = (e: MouseEvent) => {
        if (moved) {
          e.preventDefault();
          e.stopPropagation();
          moved = false;
          return;
        }
        const card = (e.target as HTMLElement | null)?.closest<HTMLElement>(".tc-card");
        if (!card) return;
        const k = cards.indexOf(card);
        if (k !== target) {
          e.preventDefault();
          goTo(k);
        }
      };

      let wheelAcc = 0;
      let wheelLock = 0;
      let wheelT: ReturnType<typeof setTimeout> | null = null;
      const onWheel = (e: WheelEvent) => {
        if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
        e.preventDefault();
        wheelAcc += e.deltaX;
        const now = performance.now();
        if (Math.abs(wheelAcc) > 45 && now - wheelLock > 450) {
          goTo(Math.round(target) + (wheelAcc > 0 ? 1 : -1));
          wheelAcc = 0;
          wheelLock = now;
        }
        if (wheelT) clearTimeout(wheelT);
        wheelT = setTimeout(() => {
          wheelAcc = 0;
        }, 160);
      };

      const onKeyDown = (e: KeyboardEvent) => {
        if (!tcRoot.contains(document.activeElement)) return;
        if (e.key === "ArrowLeft") {
          e.preventDefault();
          goTo(Math.round(target) - 1);
        } else if (e.key === "ArrowRight") {
          e.preventDefault();
          goTo(Math.round(target) + 1);
        }
      };

      const onPrev = () => goTo(Math.round(target) - 1);
      const onNext = () => goTo(Math.round(target) + 1);

      stage.addEventListener("pointerdown", onPointerDown);
      stage.addEventListener("pointermove", onPointerMove);
      stage.addEventListener("pointerup", endDrag);
      stage.addEventListener("pointercancel", endDrag);
      stage.addEventListener("lostpointercapture", endDrag);
      stage.addEventListener("click", onStageClickCapture, true);
      stage.addEventListener("wheel", onWheel, { passive: false });
      tcRoot.addEventListener("keydown", onKeyDown);
      prevBtn?.addEventListener("click", onPrev);
      nextBtn?.addEventListener("click", onNext);

      const onMouseEnter = () => {
        hovering = true;
        stopAutoplay();
      };
      const onMouseLeave = () => {
        hovering = false;
        restartAutoplay();
      };
      let io: IntersectionObserver | null = null;
      if (AUTOPLAY) {
        tcRoot.addEventListener("mouseenter", onMouseEnter);
        tcRoot.addEventListener("mouseleave", onMouseLeave);
        document.addEventListener("visibilitychange", restartAutoplay);
        if ("IntersectionObserver" in window) {
          io = new IntersectionObserver(
            ([en]) => {
              visible = en?.isIntersecting ?? true;
              restartAutoplay();
            },
            { threshold: 0.3 }
          );
          io.observe(tcRoot);
        }
      }

      const relayout = () => {
        measure();
        paint();
      };
      let ro: ResizeObserver | null = null;
      if (typeof ResizeObserver !== "undefined") {
        ro = new ResizeObserver(relayout);
        ro.observe(stage);
      } else {
        window.addEventListener("resize", relayout, { passive: true });
      }
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(relayout);
      relayout();
      restartAutoplay();

      cleanups.push(() => {
        stopAutoplay();
        if (raf) cancelAnimationFrame(raf);
        if (wheelT) clearTimeout(wheelT);
        stage.removeEventListener("pointerdown", onPointerDown);
        stage.removeEventListener("pointermove", onPointerMove);
        stage.removeEventListener("pointerup", endDrag);
        stage.removeEventListener("pointercancel", endDrag);
        stage.removeEventListener("lostpointercapture", endDrag);
        stage.removeEventListener("click", onStageClickCapture, true);
        stage.removeEventListener("wheel", onWheel);
        tcRoot.removeEventListener("keydown", onKeyDown);
        prevBtn?.removeEventListener("click", onPrev);
        nextBtn?.removeEventListener("click", onNext);
        tcRoot.removeEventListener("mouseenter", onMouseEnter);
        tcRoot.removeEventListener("mouseleave", onMouseLeave);
        document.removeEventListener("visibilitychange", restartAutoplay);
        io?.disconnect();
        ro?.disconnect();
        window.removeEventListener("resize", relayout);
      });
    });

    // ================================================================
    // 3. INTERACTIVE SCROLL JOURNEY (#interactive-journey-section)
    // ================================================================
    const jrRoot = root.querySelector<HTMLElement>("#interactive-journey-section");
    if (jrRoot) {
      const doc = document.documentElement;
      const host = jrRoot.parentElement;
      const track = jrRoot.querySelector<HTMLElement>(".jr-track");
      const stage = jrRoot.querySelector<HTMLElement>(".jr-stage");
      const reel = jrRoot.querySelector<HTMLElement>(".jr-reel");
      const cards = Array.from(jrRoot.querySelectorAll<HTMLElement>(".jr-card"));
      const heads = Array.from(jrRoot.querySelectorAll<HTMLElement>(".jr-head"));
      const descs = Array.from(jrRoot.querySelectorAll<HTMLElement>(".jr-desc"));
      const navs = Array.from(jrRoot.querySelectorAll<HTMLButtonElement>(".jr-nav button"));
      const metaIdx = jrRoot.querySelector<HTMLElement>(".jr-meta-index");
      const nextBtn = jrRoot.querySelector<HTMLButtonElement>(".jr-next");
      const nextLabel = jrRoot.querySelector<HTMLElement>(".jr-next-label");
      const N = cards.length;

      if (host && track && stage && reel && N) {
        const pad = (n: number) => String(n).padStart(2, "0");
        let cur = -1;
        let ticking = false;
        let lock = 0;

        jrRoot.style.setProperty("--steps", String(N));

        const fixOverflow = () => {
          if (!(window.CSS && CSS.supports("overflow", "clip"))) return;
          for (let el = jrRoot.parentElement; el && el !== doc; el = el.parentElement) {
            if (el === document.body) break;
            const cs = getComputedStyle(el);
            const x = cs.overflowX;
            const y = cs.overflowY;
            if (x === "visible" && y === "visible") continue;
            const scrolls = (y === "auto" || y === "scroll") && el.scrollHeight > el.clientHeight + 1;
            if (scrolls) continue;
            el.style.overflowX = x === "hidden" || x === "clip" ? "clip" : "visible";
            el.style.overflowY = y === "hidden" || y === "clip" ? "clip" : "visible";
          }
        };

        const fitWidth = () => {
          jrRoot.style.width = `${doc.clientWidth}px`;
          jrRoot.style.marginLeft = `${-host.getBoundingClientRect().left}px`;
        };

        const fitOffsets = () => {
          jrRoot.style.setProperty("--auto-top", "0px");
        };

        const render = (i: number) => {
          if (i === cur) return;
          cur = i;
          jrRoot.style.setProperty("--i", String(i));
          const mark = (el: HTMLElement, k: number) => {
            el.classList.toggle("is-active", k === i);
            el.classList.toggle("is-before", k < i);
            el.classList.toggle("is-near", Math.abs(k - i) === 1);
          };
          cards.forEach(mark);
          heads.forEach(mark);
          descs.forEach(mark);
          navs.forEach((b, k) => b.setAttribute("aria-current", k === i ? "step" : "false"));
          if (metaIdx) metaIdx.textContent = pad(i + 1);
          const isLast = i === N - 1;
          if (nextLabel) nextLabel.textContent = isLast ? "Start again" : "Next";
          nextBtn?.setAttribute("aria-label", isLast ? "Back to step 1" : `Go to step ${i + 2}`);
        };

        const geo = () => {
          const r = track.getBoundingClientRect();
          const offset = parseFloat(getComputedStyle(stage).top) || 0;
          return { r, offset, dist: Math.max(1, r.height - stage.offsetHeight) };
        };

        const fromScroll = () => {
          const { r, offset, dist } = geo();
          const p = Math.min(Math.max((offset - r.top) / dist, 0), 0.9999);
          return Math.floor(p * N);
        };

        const goTo = (iInput: number) => {
          const i = Math.max(0, Math.min(N - 1, iInput));
          const { r, offset, dist } = geo();
          window.scrollTo({
            top: Math.round(window.scrollY + r.top - offset + (dist * (i + 0.5)) / N),
            behavior: "smooth",
          });
        };

        const update = () => {
          ticking = false;
          render(fromScroll());
        };

        const onScroll = () => {
          if (!ticking) {
            ticking = true;
            requestAnimationFrame(update);
          }
        };

        let rt: ReturnType<typeof setTimeout> | null = null;
        const relayout = () => {
          fixOverflow();
          fitWidth();
          fitOffsets();
          update();
        };
        const onResize = () => {
          if (rt) clearTimeout(rt);
          rt = setTimeout(relayout, 150);
        };

        window.addEventListener("scroll", onScroll, { passive: true });
        window.addEventListener("resize", onResize, { passive: true });
        if (document.fonts && document.fonts.ready) document.fonts.ready.then(relayout);

        const onNext = () => goTo(cur === N - 1 ? 0 : cur + 1);
        nextBtn?.addEventListener("click", onNext);
        const navHandlers = navs.map((b, k) => {
          const h = () => goTo(k);
          b.addEventListener("click", h);
          return () => b.removeEventListener("click", h);
        });

        let sx = 0;
        let sy = 0;
        const onTouchStart = (e: TouchEvent) => {
          sx = e.touches[0].clientX;
          sy = e.touches[0].clientY;
        };
        const onTouchEnd = (e: TouchEvent) => {
          const dx = e.changedTouches[0].clientX - sx;
          const dy = e.changedTouches[0].clientY - sy;
          if (Math.abs(dx) < 50 || Math.abs(dx) < Math.abs(dy)) return;
          const now = Date.now();
          if (now - lock < 450) return;
          lock = now;
          goTo(cur + (dx < 0 ? 1 : -1));
        };
        reel.addEventListener("touchstart", onTouchStart, { passive: true });
        reel.addEventListener("touchend", onTouchEnd, { passive: true });

        relayout();

        cleanups.push(() => {
          if (rt) clearTimeout(rt);
          window.removeEventListener("scroll", onScroll);
          window.removeEventListener("resize", onResize);
          nextBtn?.removeEventListener("click", onNext);
          navHandlers.forEach((fn) => fn());
          reel.removeEventListener("touchstart", onTouchStart);
          reel.removeEventListener("touchend", onTouchEnd);
        });
      }
    }

    // ================================================================
    // 4. DIAGNOSTIC SHOWCASE ACCORDION (.diag-showcase-container)
    // ================================================================
    let dsUid = 0;
    root.querySelectorAll<HTMLElement>(".diag-showcase-container").forEach((dsRoot) => {
      const LEAVE_MS = 1500;
      const TEXT_SWAP_MS = 320;
      const id = `diag-showcase-${++dsUid}`;
      const items = Array.from(dsRoot.querySelectorAll<HTMLElement>(".diag-showcase-item"));
      const N = items.length;
      if (!N) return;

      const triggers = items.map((it) => it.querySelector<HTMLButtonElement>(".diag-showcase-trigger"));
      const panels = items.map((it) => it.querySelector<HTMLElement>(".diag-showcase-panel"));
      const labels = triggers.map(
        (b) => (b?.querySelector<HTMLElement>(".diag-showcase-label") || b)?.textContent?.trim() || ""
      );
      const media = dsRoot.querySelector<HTMLElement>(".diag-showcase-media");
      const imgs = media ? Array.from(media.querySelectorAll<HTMLImageElement>(".diag-showcase-img")) : [];
      const countEl = dsRoot.querySelector<HTMLElement>(".diag-showcase-count-current");
      const totalEl = dsRoot.querySelector<HTMLElement>(".diag-showcase-count-total");
      const capEl = dsRoot.querySelector<HTMLElement>(".diag-showcase-caption-title");
      const pad = (n: number) => String(n).padStart(2, "0");

      let current = Math.max(
        0,
        items.findIndex((it) => it.classList.contains("is-active"))
      );
      let token = 0;
      let textTimer: ReturnType<typeof setTimeout> | null = null;
      const imgTimers = new Map<HTMLImageElement, ReturnType<typeof setTimeout>>();

      triggers.forEach((b, k) => {
        if (!b || !panels[k]) return;
        b.id = `${id}-trigger-${k}`;
        panels[k]!.id = `${id}-panel-${k}`;
        panels[k]!.setAttribute("role", "region");
        panels[k]!.setAttribute("aria-labelledby", b.id);
        b.setAttribute("aria-controls", panels[k]!.id);
      });
      if (totalEl) totalEl.textContent = pad(N);

      const whenReady = (img: HTMLImageElement | undefined) => {
        if (!img || (img.complete && img.naturalWidth)) return Promise.resolve();
        img.loading = "eager";
        const p = img.decode
          ? img.decode().catch(() => {})
          : new Promise<void>((r) => {
              img.addEventListener("load", () => r(), { once: true });
              img.addEventListener("error", () => r(), { once: true });
            });
        return Promise.race([p, new Promise<void>((r) => setTimeout(r, 700))]);
      };

      const showImage = (i: number) => {
        const next = imgs[i];
        if (!next || next.classList.contains("is-active")) return;
        imgs.forEach((img) => {
          if (img === next || !img.classList.contains("is-active")) return;
          img.classList.remove("is-active");
          img.classList.add("is-leaving");
          const prevT = imgTimers.get(img);
          if (prevT) clearTimeout(prevT);
          imgTimers.set(
            img,
            setTimeout(() => img.classList.remove("is-leaving"), LEAVE_MS)
          );
        });
        const nextT = imgTimers.get(next);
        if (nextT) clearTimeout(nextT);
        next.style.transition = "none";
        next.classList.remove("is-leaving");
        void next.offsetWidth;
        next.style.transition = "";
        requestAnimationFrame(() => next.classList.add("is-active"));
      };

      const setText = (i: number) => {
        if (textTimer) clearTimeout(textTimer);
        const apply = () => {
          if (capEl) capEl.textContent = labels[i];
          if (countEl) countEl.textContent = pad(i + 1);
          media?.classList.remove("is-swapping");
        };
        if (reduce) {
          apply();
          return;
        }
        media?.classList.add("is-swapping");
        textTimer = setTimeout(apply, TEXT_SWAP_MS);
      };

      const syncItems = (i: number) =>
        items.forEach((it, k) => {
          const on = k === i;
          it.classList.toggle("is-active", on);
          triggers[k]?.setAttribute("aria-expanded", on ? "true" : "false");
          panels[k]?.setAttribute("aria-hidden", on ? "false" : "true");
        });

      const activate = (i: number) => {
        if (i === current) return;
        current = i;
        syncItems(i);
        setText(i);
        const t = ++token;
        whenReady(imgs[i]).then(() => {
          if (t === token) showImage(i);
        });
      };

      syncItems(current);
      imgs.forEach((img, k) => img.classList.toggle("is-active", k === current));
      if (capEl) capEl.textContent = labels[current];
      if (countEl) countEl.textContent = pad(current + 1);

      triggers.forEach((b, k) => {
        if (!b) return;
        const onClick = () => activate(k);
        const onKeyDown = (e: KeyboardEvent) => {
          let n = -1;
          if (e.key === "ArrowDown") n = (k + 1) % N;
          else if (e.key === "ArrowUp") n = (k - 1 + N) % N;
          else if (e.key === "Home") n = 0;
          else if (e.key === "End") n = N - 1;
          if (n < 0) return;
          e.preventDefault();
          triggers[n]?.focus();
        };
        b.addEventListener("click", onClick);
        b.addEventListener("keydown", onKeyDown);
        cleanups.push(() => {
          b.removeEventListener("click", onClick);
          b.removeEventListener("keydown", onKeyDown);
        });
      });

      cleanups.push(() => {
        if (textTimer) clearTimeout(textTimer);
        imgTimers.forEach((t) => clearTimeout(t));
      });
    });

    // ================================================================
    // 5. FAQ ACCORDION SINGLE-OPEN BEHAVIOR (.e-n-accordion)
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

    return () => {
      cleanups.forEach((fn) => fn());
    };
  }, []);

  return (
    <div
      ref={rootRef}
      suppressHydrationWarning
      dangerouslySetInnerHTML={markup}
    />
  );
}
