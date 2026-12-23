"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Swiper from "swiper";
import { Navigation } from "swiper/modules";
import "swiper/css";
import pagesMarkup from "@/data/pages-markup.json";
import { initElementorMotionFx } from "@/lib/motionFx";
import "@/styles/about.css";

gsap.registerPlugin(ScrollTrigger);

interface DoctorBio {
  photo: string;
  name: string;
  role: string;
  focus: string;
  bio: string[];
}

const DOCTORS: Record<string, DoctorBio> = {
  "dr-monika": {
    photo: "",
    name: "Dr. Monica Patil",
    role: "Oral Surgeon & Implantologist",
    focus: "",
    bio: [
      "With a decade of surgical experience, Dr. Monica Patil offers advanced expertise in oral and maxillofacial surgery, combining clinical precision with a thoughtful, meticulous approach. Her practice includes complex tooth extractions, oral surgical procedures, and dental implant surgery, with a strong focus on minimally invasive techniques, tissue preservation, and predictable outcomes.",
      "Known for her calm and compassionate manner, Dr. Patil is committed to making every patient feel comfortable, informed, and confident throughout treatment. Through careful planning, clear communication, and personalised care, she delivers surgical excellence while ensuring a reassuring experience from consultation through recovery.",
    ],
  },
  "dr-karishma": {
    photo: "",
    name: "Dr. Karishma Mutha",
    role: "Orthodontist & Dentofacial Orthopaedist",
    focus: "",
    bio: [
      "A Gold Medalist in Orthodontics, Dr. Karishma Mutha combines advanced clinical expertise with a thoughtful, personalised approach to care. Specialising in orthodontics and dentofacial orthopaedics, she focuses on dental alignment, facial harmony, and smile aesthetics to create results that look natural, feel comfortable, and stand the test of time.",
      "Dr. Mutha offers tailored treatment with INVISALIGN, SPARK clear aligners, and advanced orthodontic techniques, carefully considering each patient’s unique needs, features, and goals. Her approach goes beyond simply straightening teeth—she creates balanced, harmonious smiles that complement the face and support lasting oral health and function.",
      "Warm, attentive, and committed to patient education, Dr. Mutha ensures every individual feels comfortable, informed, and confident throughout their orthodontic journey.",
    ],
  },
  "dr-pushkar": {
    photo: "",
    name: "Dr. Pushkar Gawande",
    role: "Oral & Maxillofacial Surgeon",
    focus: "Special focus on Oncosurgery, Maxillofacial Trauma & Orthognathic Surgery",
    bio: [
      "Dr. Pushkar Gawande provides specialised surgical care in oral oncosurgery, maxillofacial trauma, and orthognathic surgery. His practice includes the assessment and management of oral and maxillofacial tumours, complex facial injuries, and jaw conditions requiring corrective surgery. Each treatment plan is tailored to the patient’s clinical needs, treatment objectives, and overall wellbeing.",
      "Through thorough planning and precise surgical technique, Dr. Gawande focuses on supporting functional recovery and achieving appropriate facial form and balance. He combines clinical expertise with a compassionate, patient-centred approach, providing clear guidance and personalised care to patients and their families throughout the treatment journey.",
    ],
  },
  "dr-ankita": {
    photo: "",
    name: "Dr. Ankita Dalvi",
    role: "Periodontist & Laser Specialist",
    focus: "",
    bio: [
      "Dr. Ankita Dalvi is a skilled periodontist specialising in the diagnosis and treatment of gum disease, periodontal surgery, and soft-tissue regeneration. Through comprehensive assessments and evidence-based techniques, she works to preserve natural teeth, restore periodontal health, and support the long-term function, stability, and aesthetics of every smile.",
      "Dr. Dalvi develops personalised treatment plans tailored to each patient’s clinical needs and goals. Her approach combines technical precision with a strong commitment to comfort, healthy tissue preservation, and predictable outcomes. She believes that healthy, stable gums provide the essential foundation for comfortable oral function, lasting dental health, and confident smiles.",
    ],
  },
};

const HALO_SHAPE = [
  0.9019, 0.919, 0.9352, 0.9527, 0.9702, 0.9835, 0.9935, 0.9992, 1, 0.9965, 0.9896, 0.9793, 0.9654, 0.9493, 0.9323,
  0.914, 0.8965, 0.8803, 0.8634, 0.8483, 0.8348, 0.8219, 0.811, 0.8025, 0.7959, 0.7926, 0.7911, 0.7923, 0.7959, 0.8022,
  0.8111, 0.8222, 0.8347, 0.8493, 0.8644, 0.8806, 0.8985, 0.9173, 0.9352, 0.9518, 0.967, 0.9796, 0.9887, 0.9956, 0.9982,
  0.9956, 0.9894, 0.9792, 0.9647, 0.948, 0.9306, 0.913, 0.8956, 0.8786, 0.8625, 0.847, 0.8325, 0.8214, 0.8118, 0.805,
  0.7993, 0.7951, 0.7939, 0.7951, 0.7987, 0.8053, 0.8142, 0.8239, 0.8362, 0.8516, 0.8677, 0.8847,
];

export function AboutClient() {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    ScrollTrigger.config({ ignoreMobileResize: true });
    const cleanups: Array<() => void> = [];
    const reduceMotion =
      typeof window !== "undefined" &&
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // ================================================================
    // 1. HALO MASK ORGANIC BREATHING / ROTATING PHOTO REVEAL
    // ================================================================
    {
      const FIT = 0.99;
      const RING = 6;
      const GROW_MS = 2400;
      const N = HALO_SHAPE.length;
      const TAU = Math.PI * 2;
      const DEG = Math.PI / 180;
      const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

      const shapePoints = (ax: number, ay: number): Array<[number, number]> => {
        const p: Array<[number, number]> = [];
        for (let i = 0; i < N; i++) {
          const phi = Math.PI + (i / N) * TAU;
          p.push([Math.cos(phi) * HALO_SHAPE[i] * ax, Math.sin(phi) * HALO_SHAPE[i] * ay]);
        }
        return p;
      };

      const extents = (p: Array<[number, number]>, rad: number) => {
        const c = Math.cos(rad);
        const s = Math.sin(rad);
        let ex = 0;
        let ey = 0;
        for (let i = 0; i < p.length; i++) {
          ex = Math.max(ex, Math.abs(p[i][0] * c - p[i][1] * s));
          ey = Math.max(ey, Math.abs(p[i][0] * s + p[i][1] * c));
        }
        return { x: ex, y: ey };
      };

      const polar = (p: Array<[number, number]>) => {
        const a = p
          .map((q) => [Math.atan2(q[1], q[0]), Math.hypot(q[0], q[1])] as [number, number])
          .sort((u, v) => u[0] - v[0]);
        return (phiInput: number) => {
          const phi = Math.atan2(Math.sin(phiInput), Math.cos(phiInput));
          for (let i = 0; i < a.length; i++) {
            const u = a[i];
            const v = a[(i + 1) % a.length];
            const lo = u[0];
            const hi = i + 1 < a.length ? v[0] : v[0] + TAU;
            const x = phi < lo ? phi + TAU : phi;
            if (x >= lo && x <= hi) return u[1] + (v[1] - u[1]) * ((x - lo) / (hi - lo || 1));
          }
          return a[0][1];
        };
      };

      const mirrorTurn = (p: Array<[number, number]>) => {
        const A = polar(p);
        const B = polar(p.map((q) => [-q[0], q[1]] as [number, number]));
        let best = 0;
        let err = Infinity;
        for (let d = -120; d <= 120; d++) {
          let e = 0;
          for (let k = 0; k < 72; k++) {
            const phi = k * 5 * DEG;
            const q = A(phi - d * DEG) - B(phi);
            e += q * q;
          }
          if (e < err - 1e-9 || (Math.abs(e - err) < 1e-9 && Math.abs(d) < Math.abs(best))) {
            err = e;
            best = d;
          }
        }
        return best;
      };

      const pathFrom = (p: Array<[number, number]>, c: number) => {
        const q = p.map((v) => [c + v[0], c + v[1]]);
        let d = `M${q[0][0].toFixed(1)},${q[0][1].toFixed(1)}`;
        for (let j = 0; j < N; j++) {
          const a = q[(j - 1 + N) % N];
          const b = q[j];
          const e = q[(j + 1) % N];
          const f = q[(j + 2) % N];
          d +=
            `C${(b[0] + (e[0] - a[0]) / 6).toFixed(1)},${(b[1] + (e[1] - a[1]) / 6).toFixed(1)} ` +
            `${(e[0] - (f[0] - b[0]) / 6).toFixed(1)},${(e[1] - (f[1] - b[1]) / 6).toFixed(1)} ` +
            `${e[0].toFixed(1)},${e[1].toFixed(1)}`;
        }
        return `${d}Z`;
      };

      const injectedStyles: HTMLStyleElement[] = [];

      const ensureGrowKeyframes = () => {
        if (document.getElementById("hm-grow-kf")) return;
        let a = "";
        let b = "";
        const K = 48;
        for (let k = 0; k <= K; k++) {
          const t = Math.pow(k / K, 1.7);
          const s = Math.max(0.004, 1 - Math.pow(1 - t, 4));
          const p = `${(t * 100).toFixed(3)}%`;
          a += `${p}{transform:scale(${s.toFixed(5)})}`;
          b += `${p}{transform:scale(${(1 / s).toFixed(5)})}`;
        }
        const st = document.createElement("style");
        st.id = "hm-grow-kf";
        st.textContent =
          `@keyframes hm-grow{${a}}@keyframes hm-ungrow{${b}}` +
          `.hm-in .hm-reveal,.hm-in .hm-ungrow{animation-duration:${GROW_MS}ms}`;
        document.head.appendChild(st);
        injectedStyles.push(st);
      };

      const turnKeyframes = (id: number, p: Array<[number, number]>, W: number, H: number) => {
        const turn = mirrorTurn(p);
        const M = 24;
        let a = "";
        let b = "";
        const fitAt = (deg: number) => {
          const e = extents(p, deg * DEG);
          return Math.min(1, ((W / 2) * FIT) / e.x, ((H / 2) * FIT) / e.y);
        };
        const frame = (pct: number, deg: number) => {
          const k = fitAt(deg);
          a += `${pct.toFixed(2)}%{transform:rotate(${deg.toFixed(2)}deg) scale(${k.toFixed(4)})}`;
          b += `${pct.toFixed(2)}%{transform:scale(${(1 / k).toFixed(4)}) rotate(${(-deg).toFixed(2)}deg)}`;
        };
        frame(0, 0);
        for (let j = 0; j <= M; j++) frame(30 + (20 * j) / M, turn * ease(j / M));
        for (let j = 0; j <= M; j++) frame(80 + (20 * j) / M, turn * (1 - ease(j / M)));
        let st = document.getElementById(`hm-kf-${id}`) as HTMLStyleElement | null;
        if (!st) {
          st = document.createElement("style");
          st.id = `hm-kf-${id}`;
          document.head.appendChild(st);
          injectedStyles.push(st);
        }
        st.textContent = `@keyframes hm-turn-${id}{${a}}@keyframes hm-unturn-${id}{${b}}`;
      };

      const svgURL = (D: number, body: string) =>
        `url("data:image/svg+xml;charset=utf-8,${encodeURIComponent(
          `<svg xmlns="http://www.w3.org/2000/svg" width="${D}" height="${D}" viewBox="0 0 ${D} ${D}">${body}</svg>`
        )}")`;

      const setMask = (el: HTMLElement, url: string) => {
        el.style.webkitMaskImage = url;
        el.style.maskImage = url;
      };

      const makeDiv = (cls: string, parent?: HTMLElement) => {
        const n = document.createElement("div");
        n.className = cls;
        if (parent) parent.appendChild(n);
        return n;
      };

      let uidCounter = 0;
      const buildHaloMask = (img: HTMLImageElement) => {
        ensureGrowKeyframes();
        if (img.dataset.hmReady) return;
        img.dataset.hmReady = "1";
        const host = img.parentElement;
        if (!host) return;
        const uidOf = ++uidCounter;
        host.classList.add("hm-host");
        const stage = makeDiv("hm-stage");
        const reveal = makeDiv("hm-reveal", stage);
        const turn = makeDiv("hm-turn", reveal);
        const photo = makeDiv("hm-l hm-photo", turn);
        const up = makeDiv("hm-up", photo);
        const upG = makeDiv("hm-ungrow", up);
        const pic = makeDiv("hm-pic", upG);
        const halo = makeDiv("hm-l hm-halo", turn);
        makeDiv("hm-conic", makeDiv("hm-wipe-in", makeDiv("hm-wipe", halo)));
        const beam = makeDiv("hm-l hm-beam", turn);
        const bUp = makeDiv("hm-up", beam);
        makeDiv("hm-band", makeDiv("hm-ungrow", bUp));
        host.appendChild(stage);
        img.classList.add("hm-src");

        let el: HTMLElement | null = img;
        for (let n = 0; el && n < 4; el = el.parentElement, n++) {
          const st = getComputedStyle(el);
          if ((st.maskImage && st.maskImage !== "none") || (st.webkitMaskImage && st.webkitMaskImage !== "none")) {
            el.style.setProperty("-webkit-mask-image", "none", "important");
            el.style.setProperty("mask-image", "none", "important");
          }
          if (st.clipPath && st.clipPath !== "none") el.style.setProperty("clip-path", "none", "important");
          if (el !== img && st.boxShadow && st.boxShadow !== "none") {
            el.style.setProperty("box-shadow", "none", "important");
          }
          if (el.classList.contains("elementor-widget")) break;
        }

        let lastKey = "";
        const layout = () => {
          const W0 = img.offsetWidth;
          const H0 = img.offsetHeight;
          if (!W0 || !H0) return;
          const key = `${W0}x${H0}:${img.offsetLeft},${img.offsetTop}`;
          if (key === lastKey) return;
          lastKey = key;

          const unit = shapePoints(1, 1);
          const turnDeg = mirrorTurn(unit);
          let ex = 0;
          let ey = 0;
          for (let t = 0; t <= 1.0001; t += 0.02) {
            const e = extents(unit, turnDeg * t * DEG);
            ex = Math.max(ex, e.x);
            ey = Math.max(ey, e.y);
          }
          const R = Math.min(W0 / 2 / ex, H0 / 2 / ey) * FIT;
          const pts = shapePoints(R, R);
          const P = Math.ceil(RING + 4);
          const D = Math.ceil(2 * R + 2 * P);
          const c = D / 2;
          const d = pathFrom(pts, c);

          stage.style.width = `${D}px`;
          stage.style.height = `${D}px`;
          stage.style.left = `${img.offsetLeft + W0 / 2 - c}px`;
          stage.style.top = `${img.offsetTop + H0 / 2 - c}px`;

          const Q = Math.ceil(2 * R + 2);
          [up, bUp].forEach((u) => {
            u.style.width = `${Q}px`;
            u.style.height = `${Q}px`;
            u.style.left = `${c - Q / 2}px`;
            u.style.top = `${c - Q / 2}px`;
          });

          turnKeyframes(uidOf, pts, 1e6, 1e6);
          stage.style.setProperty("--hm-turn", `hm-turn-${uidOf}`);
          stage.style.setProperty("--hm-unturn", `hm-unturn-${uidOf}`);

          const src = img.currentSrc || img.src;
          if (pic.dataset.src !== src) {
            pic.dataset.src = src;
            pic.style.backgroundImage = `url("${src.replace(/"/g, "%22")}")`;
          }

          setMask(photo, svgURL(D, `<path d="${d}" fill="#fff"/>`));
          setMask(halo, svgURL(D, `<path d="${d}" fill="none" stroke="#fff" stroke-width="${RING}" stroke-linejoin="round"/>`));
          setMask(beam, svgURL(D, `<path d="${d}" fill="none" stroke="#fff" stroke-width="${RING}" stroke-linejoin="round"/>`));
        };

        layout();
        img.addEventListener("load", layout);
        let ro: ResizeObserver | null = null;
        let pending = 0;
        if ("ResizeObserver" in window) {
          ro = new ResizeObserver(() => {
            if (!pending) {
              pending = requestAnimationFrame(() => {
                pending = 0;
                layout();
              });
            }
          });
          ro.observe(img);
        }

        const io = new IntersectionObserver(
          (es) => {
            es.forEach((e) => {
              if (e.isIntersecting) {
                if (!stage.classList.contains("hm-in")) {
                  setTimeout(() => stage.classList.add("hm-done"), 2500);
                }
                stage.classList.add("hm-in");
                stage.classList.remove("hm-off");
              } else if (stage.classList.contains("hm-in")) {
                stage.classList.add("hm-off");
              }
            });
          },
          { threshold: 0.2 }
        );
        io.observe(host);

        cleanups.push(() => {
          img.removeEventListener("load", layout);
          ro?.disconnect();
          io.disconnect();
          stage.remove();
          img.classList.remove("hm-src");
          delete img.dataset.hmReady;
        });
      };

      const targets = root.querySelectorAll<HTMLElement>(".halo-mask, .elementor-element-faf9ee1");
      targets.forEach((el) => {
        const img = (el.tagName === "IMG" ? el : el.querySelector("img")) as HTMLImageElement | null;
        if (img) buildHaloMask(img);
      });

      cleanups.push(() => {
        injectedStyles.forEach((st) => st.remove());
      });
    }

    // ================================================================
    // 2. DOCTOR BIO MODAL (#h32-doctor-modal)
    // ================================================================
    const modal = root.querySelector<HTMLElement>("#h32-doctor-modal");
    if (modal) {
      const panel = modal.querySelector<HTMLElement>(".h32m__panel");
      const img = modal.querySelector<HTMLImageElement>(".h32m__img");
      const nameEl = modal.querySelector<HTMLElement>(".h32m__name");
      const roleEl = modal.querySelector<HTMLElement>(".h32m__role");
      const focEl = modal.querySelector<HTMLElement>(".h32m__focus");
      const bioEl = modal.querySelector<HTMLElement>(".h32m__bio");
      const scroll = modal.querySelector<HTMLElement>(".h32m__scroll");
      const closeBtn = modal.querySelector<HTMLElement>(".h32m__close");

      let lastTrigger: HTMLElement | null = null;
      let animTimer: ReturnType<typeof setTimeout> | null = null;

      const photoFor = (id: string, card: HTMLElement) => {
        if (DOCTORS[id]?.photo) return DOCTORS[id].photo;
        const bg = getComputedStyle(card).backgroundImage || "";
        const m = bg.match(/url\(["']?(.*?)["']?\)/);
        return m ? m[1] : "";
      };

      const fill = (id: string, card: HTMLElement) => {
        const d = DOCTORS[id];
        if (!d) return;
        if (nameEl) nameEl.textContent = d.name;
        if (roleEl) roleEl.textContent = d.role;
        if (focEl) {
          focEl.textContent = d.focus;
          focEl.style.display = d.focus ? "" : "none";
        }
        if (bioEl) {
          bioEl.innerHTML = "";
          d.bio.forEach((t) => {
            const p = document.createElement("p");
            p.textContent = t;
            bioEl.appendChild(p);
          });
        }
        if (scroll) scroll.scrollTop = 0;
        if (img) {
          const src = photoFor(id, card);
          img.classList.remove("is-loaded");
          img.alt = d.name;
          if (src) {
            img.onload = () => img.classList.add("is-loaded");
            img.src = src;
            if (img.complete && img.naturalWidth) img.classList.add("is-loaded");
          } else {
            img.removeAttribute("src");
          }
        }
      };

      const flagAnimating = () => {
        modal.classList.add("is-animating");
        if (animTimer) clearTimeout(animTimer);
        animTimer = setTimeout(() => modal.classList.remove("is-animating"), 700);
      };

      const lockScroll = () => {
        const sbw = window.innerWidth - document.documentElement.clientWidth;
        if (sbw > 0) document.body.style.paddingRight = `${sbw}px`;
        document.documentElement.classList.add("h32m-lock");
      };

      const unlockScroll = () => {
        document.documentElement.classList.remove("h32m-lock");
        document.body.style.paddingRight = "";
      };

      const openModal = (id: string, card: HTMLElement) => {
        lastTrigger = card;
        fill(id, card);
        lockScroll();
        modal.setAttribute("aria-hidden", "false");
        flagAnimating();
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            modal.classList.add("is-open");
            closeBtn?.focus({ preventScroll: true });
          });
        });
      };

      const closeModal = () => {
        if (!modal.classList.contains("is-open")) return;
        flagAnimating();
        modal.classList.remove("is-open");
        modal.setAttribute("aria-hidden", "true");
        setTimeout(unlockScroll, 450);
        lastTrigger?.focus({ preventScroll: true });
      };

      Object.keys(DOCTORS).forEach((id) => {
        const card = root.querySelector<HTMLElement>(`#${id}`);
        if (!card) return;
        card.classList.add("h32-card-clickable");
        card.setAttribute("role", "button");
        card.setAttribute("tabindex", "0");
        card.setAttribute("aria-label", `Read more about ${DOCTORS[id].name}`);
        card.setAttribute("aria-haspopup", "dialog");

        const onClick = (e: Event) => {
          e.preventDefault();
          openModal(id, card);
        };
        const onKeyDown = (e: KeyboardEvent) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            openModal(id, card);
          }
        };
        card.addEventListener("click", onClick);
        card.addEventListener("keydown", onKeyDown);
        cleanups.push(() => {
          card.removeEventListener("click", onClick);
          card.removeEventListener("keydown", onKeyDown);
        });
      });

      const onModalClick = (e: MouseEvent) => {
        if ((e.target as HTMLElement | null)?.closest("[data-h32-close]")) closeModal();
      };
      const onDocKeyDown = (e: KeyboardEvent) => {
        if (!modal.classList.contains("is-open")) return;
        if (e.key === "Escape") {
          closeModal();
          return;
        }
        if (e.key === "Tab" && panel) {
          const focusables = panel.querySelectorAll<HTMLElement>("button, [href], [tabindex]:not([tabindex='-1'])");
          const first = focusables[0];
          const last = focusables[focusables.length - 1];
          if (e.shiftKey && document.activeElement === first) {
            e.preventDefault();
            last?.focus();
          } else if (!e.shiftKey && document.activeElement === last) {
            e.preventDefault();
            first?.focus();
          }
        }
      };

      modal.addEventListener("click", onModalClick);
      document.addEventListener("keydown", onDocKeyDown);
      cleanups.push(() => {
        modal.removeEventListener("click", onModalClick);
        document.removeEventListener("keydown", onDocKeyDown);
        unlockScroll();
      });
    }

    // ================================================================
    // 3. MODERN FEATURE TABS (.modern-feature-tabs-halo32) + 5. SCALE CARD (.scale-card-section)
    // ================================================================
    const ctx = gsap.context(() => {
      // 3. Modern Feature Tabs
      root.querySelectorAll<HTMLElement>(".modern-feature-tabs-halo32").forEach((tabRoot) => {
        const tabs = Array.from(tabRoot.querySelectorAll<HTMLElement>(".halo32-tab"));
        const panels = Array.from(tabRoot.querySelectorAll<HTMLElement>(".halo32-panel"));
        const copies = Array.from(tabRoot.querySelectorAll<HTMLElement>(".halo32-copy-item"));
        const nav = tabRoot.querySelector<HTMLElement>(".halo32-nav");
        if (!tabs.length || tabs.length !== panels.length || tabs.length !== copies.length) return;

        let current = -1;
        const activate = (index: number) => {
          if (index === current) return;
          current = index;
          tabs.forEach((tab, i) => {
            const on = i === index;
            tab.classList.toggle("is-active", on);
            if (on) tab.setAttribute("aria-current", "step");
            else tab.removeAttribute("aria-current");
            panels[i].classList.toggle("is-active", on);
            copies[i].classList.toggle("is-active", on);
            copies[i].setAttribute("aria-hidden", on ? "false" : "true");
          });
          if (window.innerWidth <= 1024 && nav) {
            const t = tabs[index];
            const left = t.offsetLeft - (nav.clientWidth - t.offsetWidth) / 2;
            try {
              nav.scrollTo({ left, behavior: "smooth" });
            } catch {
              nav.scrollLeft = left;
            }
          }
        };

        activate(0);

        if (reduceMotion) {
          tabRoot.classList.add("is-static");
          tabs.forEach((tab, idx) => {
            const onClick = () => activate(idx);
            tab.addEventListener("click", onClick);
            cleanups.push(() => tab.removeEventListener("click", onClick));
          });
          return;
        }

        const VH_PER_STEP = 0.8;
        const st = ScrollTrigger.create({
          id: "halo32-feature-tabs",
          trigger: tabRoot,
          start: "top top",
          end: () => `+=${Math.round(window.innerHeight * VH_PER_STEP * tabs.length)}`,
          pin: true,
          pinSpacing: true,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            const idx = Math.min(tabs.length - 1, Math.floor(self.progress * tabs.length));
            activate(idx);
          },
        });

        // Allow direct tab clicks to smoothly jump to the corresponding scroll position
        tabs.forEach((tab, idx) => {
          tab.style.cursor = "pointer";
          const onClick = () => {
            const targetScroll = st.start + ((idx + 0.15) / tabs.length) * (st.end - st.start);
            window.scrollTo({ top: targetScroll, behavior: "smooth" });
          };
          tab.addEventListener("click", onClick);
          cleanups.push(() => tab.removeEventListener("click", onClick));
        });
      });

      // 5. Scale Card Section
      root.querySelectorAll<HTMLElement>(".scale-card-section").forEach((scsRoot) => {
        if (reduceMotion) {
          scsRoot.classList.add("is-static");
          return;
        }
        const host = scsRoot.parentElement;
        const stage = scsRoot.querySelector<HTMLElement>(".scs-stage");
        const intro = scsRoot.querySelector<HTMLElement>(".scs-intro");
        const slot = scsRoot.querySelector<HTMLElement>(".scs-slot");
        const card = scsRoot.querySelector<HTMLElement>(".scs-card");
        const media = scsRoot.querySelector<HTMLElement>(".scs-media img, .scs-media video");
        const overlay = scsRoot.querySelector<HTMLElement>(".scs-overlay");
        const items = Array.from(scsRoot.querySelectorAll<HTMLElement>(".scs-col, .scs-actions"));
        if (!host || !stage || !slot || !card) return;

        const inherit = scsRoot.getAttribute("data-inherit-bg") === "true";
        const nearestOpaqueBg = (el: HTMLElement | null) => {
          for (let n: HTMLElement | null = el; n && n.nodeType === 1; n = n.parentElement) {
            const c = getComputedStyle(n).backgroundColor;
            if (c && c !== "transparent" && !/rgba\(\s*0,\s*0,\s*0,\s*0\s*\)/.test(c)) return c;
          }
          return "#b1706b";
        };

        const measure = () => {
          const cs = getComputedStyle(host);
          const left =
            host.getBoundingClientRect().left +
            (parseFloat(cs.paddingLeft) || 0) +
            (parseFloat(cs.borderLeftWidth) || 0);
          scsRoot.style.setProperty("--scs-offset", `${-left}px`);
          scsRoot.style.setProperty("--scs-width", `${document.documentElement.clientWidth}px`);
          if (inherit) scsRoot.style.setProperty("--scs-bg", nearestOpaqueBg(host));
        };

        measure();
        ScrollTrigger.addEventListener("refreshInit", measure);
        cleanups.push(() => ScrollTrigger.removeEventListener("refreshInit", measure));

        const shadowFrom = "0px 30px 70px -28px rgba(0,0,0,0.35), 0px 8px 24px -12px rgba(0,0,0,0.18)";
        const shadowTo = "0px 0px 0px 0px rgba(0,0,0,0), 0px 0px 0px 0px rgba(0,0,0,0)";

        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            id: "scale-card-section",
            trigger: scsRoot,
            start: "top top",
            end: () => `+=${Math.round(stage.offsetHeight * (window.innerWidth < 768 ? 1.35 : 1.75))}`,
            scrub: 1,
            pin: true,
            pinSpacing: true,
            anticipatePin: 1,
            invalidateOnRefresh: true,
          },
        });

        if (intro) tl.to(intro, { y: -70, autoAlpha: 0, ease: "power2.out", duration: 0.3 }, 0);
        tl.fromTo(
          card,
          {
            left: 0,
            top: 0,
            width: () => slot.offsetWidth,
            height: () => slot.offsetHeight,
            borderTopLeftRadius: "60px",
            borderTopRightRadius: "60px",
            borderBottomRightRadius: "60px",
            borderBottomLeftRadius: "60px",
            boxShadow: shadowFrom,
          },
          {
            left: () => -slot.offsetLeft,
            top: () => -slot.offsetTop,
            width: () => stage.offsetWidth,
            height: () => stage.offsetHeight,
            borderTopLeftRadius: "0px",
            borderTopRightRadius: "0px",
            borderBottomRightRadius: "0px",
            borderBottomLeftRadius: "0px",
            boxShadow: shadowTo,
            ease: "power2.inOut",
            duration: 0.7,
          },
          0.04
        );
        if (media) tl.fromTo(media, { scale: 1.18 }, { scale: 1, ease: "power2.inOut", duration: 0.7 }, 0.04);
        if (overlay) tl.fromTo(overlay, { autoAlpha: 0 }, { autoAlpha: 1, ease: "power1.out", duration: 0.18 }, 0.6);
        if (items.length) {
          tl.fromTo(
            items,
            { y: 44, autoAlpha: 0 },
            { y: 0, autoAlpha: 1, ease: "power3.out", duration: 0.26, stagger: 0.08 },
            0.64
          );
        }
        tl.to(
          card,
          { borderBottomLeftRadius: "60px", borderBottomRightRadius: "60px", ease: "power2.out", duration: 0.15 },
          0.85
        );
        tl.to({}, { duration: 0.05 });
      });
    }, root);

    // ================================================================
    // 4. HALO TECH SWIPER (.haloTechSwiper)
    // ================================================================
    const swiperEl = root.querySelector<HTMLElement>(".haloTechSwiper");
    let swiperInstance: Swiper | null = null;
    if (swiperEl) {
      swiperInstance = new Swiper(swiperEl, {
        modules: [Navigation],
        speed: 850,
        grabCursor: true,
        watchSlidesProgress: true,
        resistanceRatio: 0.72,
        observer: true,
        observeParents: true,
        navigation: {
          nextEl: ".halo-tech-slider__next",
          prevEl: ".halo-tech-slider__prev",
        },
        breakpoints: {
          0: { slidesPerView: 1.03, spaceBetween: 16 },
          600: { slidesPerView: 1.18, spaceBetween: 18 },
          768: { slidesPerView: 1.35, spaceBetween: 22 },
          1100: { slidesPerView: 1.55, spaceBetween: 24 },
        },
      });
    }

    // 6. ELEMENTOR MOTION FX SCROLL PARALLAX
    cleanups.push(initElementorMotionFx(root));

    const refreshTimer = setTimeout(() => {
      ScrollTrigger.sort();
      ScrollTrigger.refresh();
    }, 200);

    return () => {
      clearTimeout(refreshTimer);
      swiperInstance?.destroy(true, true);
      cleanups.forEach((fn) => fn());
      ctx.revert();
    };
  }, []);

  return (
    <div
      ref={rootRef}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: pagesMarkup.pages.about }}
    />
  );
}
