"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import pagesMarkup from "@/data/pages-markup.json";
import "@/styles/gallery.css";

gsap.registerPlugin(ScrollTrigger);

interface LightboxImage {
  src: string;
  alt: string;
}

export function GalleryClient() {
  const rootRef = useRef<HTMLDivElement>(null);
  const [images, setImages] = useState<LightboxImage[]>([]);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const galleryHtml = useMemo(() => ({ __html: pagesMarkup.pages.gallery }), []);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const galleryContainer = root.querySelector<HTMLElement>(".elementor-gallery__container");
    if (galleryContainer) {
      galleryContainer.classList.add("e-gallery-container", "e-gallery-grid", "e-gallery--ltr");
      galleryContainer.classList.remove("e-gallery--lazyload");
      galleryContainer.style.display = "grid";
      galleryContainer.style.gridTemplateColumns = "repeat(2, minmax(0, 1fr))";
      galleryContainer.style.setProperty("--hgap", "60px");
      galleryContainer.style.setProperty("--vgap", "60px");

      const updateGap = () => {
        const gap = window.innerWidth <= 1024 ? "10px" : "60px";
        galleryContainer.style.gap = gap;
      };
      updateGap();
      window.addEventListener("resize", updateGap, { passive: true });

      const items = Array.from(galleryContainer.querySelectorAll<HTMLAnchorElement>(".e-gallery-item"));
      const extracted: LightboxImage[] = [];

      const clickCleanups: Array<() => void> = [];
      items.forEach((item, idx) => {
        item.style.position = "relative";
        item.style.display = "block";
        item.style.width = "100%";
        item.style.overflow = "hidden";
        item.style.cursor = "pointer";

        const imgDiv = item.querySelector<HTMLElement>(".e-gallery-image");
        const thumb = imgDiv?.getAttribute("data-thumbnail") || item.getAttribute("href") || "";
        const alt = imgDiv?.getAttribute("aria-label") || `Halo32 Dentistry Clinic Photo ${idx + 1}`;
        extracted.push({ src: thumb, alt });

        if (imgDiv && thumb) {
          imgDiv.classList.add("e-gallery-image-loaded");
          imgDiv.style.backgroundImage = `url("${thumb}")`;
          imgDiv.style.backgroundSize = "cover";
          imgDiv.style.backgroundPosition = "center";
          imgDiv.style.width = "100%";
          imgDiv.style.paddingBottom = "66.6667%";
        }

        const onClick = (e: MouseEvent) => {
          e.preventDefault();
          setActiveIndex(idx);
        };
        item.addEventListener("click", onClick);
        clickCleanups.push(() => item.removeEventListener("click", onClick));
      });

      setImages(extracted);

      // Smooth staggered GSAP ScrollTrigger entrance reveal for gallery cards
      const reduceMotion =
        typeof window !== "undefined" &&
        window.matchMedia &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      let ctx: gsap.Context | null = null;
      if (!reduceMotion && items.length) {
        ctx = gsap.context(() => {
          gsap.set(items, { opacity: 0, y: 36, scale: 0.94 });
          ScrollTrigger.batch(items, {
            start: "top 90%",
            once: true,
            onEnter: (batch) => {
              gsap.to(batch, {
                opacity: 1,
                y: 0,
                scale: 1,
                duration: 0.75,
                ease: "power3.out",
                stagger: 0.1,
                clearProps: "transform",
              });
            },
          });
        }, root);
      }

      return () => {
        ctx?.revert();
        window.removeEventListener("resize", updateGap);
        clickCleanups.forEach((fn) => fn());
      };
    }
  }, []);

  // Keyboard navigation in Lightbox
  useEffect(() => {
    if (activeIndex === null) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActiveIndex(null);
      else if (e.key === "ArrowRight") setActiveIndex((i) => (i === null ? 0 : (i + 1) % images.length));
      else if (e.key === "ArrowLeft") setActiveIndex((i) => (i === null ? 0 : (i - 1 + images.length) % images.length));
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [activeIndex, images.length]);

  return (
    <>
      <div
        ref={rootRef}
        dangerouslySetInnerHTML={galleryHtml}
      />

      {activeIndex !== null && images[activeIndex] && (
        <div
          className="fixed inset-0 z-[99999] flex items-center justify-center bg-black/90 backdrop-blur-sm p-4 sm:p-8"
          role="dialog"
          aria-modal="true"
          aria-label="Clinic Gallery Lightbox"
          onClick={(e) => {
            if (e.target === e.currentTarget) setActiveIndex(null);
          }}
        >
          <div className="absolute top-5 left-6 text-sm font-medium text-[#DFD5C7]/80">
            {activeIndex + 1} / {images.length}
          </div>

          <button
            type="button"
            onClick={() => setActiveIndex(null)}
            aria-label="Close lightbox"
            className="absolute top-4 right-5 flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-[#C1AB8B] hover:text-[#231F20] cursor-pointer"
          >
            <svg width="18" height="18" viewBox="0 0 16 16" fill="none">
              <path d="M2 2L14 14M14 2L2 14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </button>

          <button
            type="button"
            onClick={() => setActiveIndex((activeIndex - 1 + images.length) % images.length)}
            aria-label="Previous image"
            className="absolute left-3 sm:left-6 flex h-12 w-12 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-[#C1AB8B] hover:text-[#231F20] cursor-pointer"
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
              <path d="M15 18l-6-6 6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>

          <img
            src={images[activeIndex].src}
            alt={images[activeIndex].alt}
            className="max-h-[84vh] max-w-[88vw] rounded-2xl object-contain shadow-2xl"
          />

          <button
            type="button"
            onClick={() => setActiveIndex((activeIndex + 1) % images.length)}
            aria-label="Next image"
            className="absolute right-3 sm:right-6 flex h-12 w-12 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-[#C1AB8B] hover:text-[#231F20] cursor-pointer"
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
              <path d="M9 18l6-6-6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </div>
      )}
    </>
  );
}
