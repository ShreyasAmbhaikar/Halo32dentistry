"use client";

import React, { useEffect, useMemo, useRef } from "react";
import { usePathname } from "next/navigation";
import pagesMarkup from "@/data/pages-markup.json";

export function Header() {
  const containerRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();
  const headerHtml = useMemo(() => ({ __html: pagesMarkup.header }), []);

  // Wire up desktop hover-intent dropdowns, mobile menu toggle, active nav state, and outside-click closing
  useEffect(() => {
    const root = containerRef.current;
    if (!root) return;

    const toggleBtn = root.querySelector<HTMLElement>(".elementor-menu-toggle");
    const mobileNav = root.querySelector<HTMLElement>(".elementor-nav-menu--dropdown.elementor-nav-menu__container");
    const desktopNav = root.querySelector<HTMLElement>(".elementor-nav-menu--main");

    const closeTimers = new WeakMap<HTMLElement, ReturnType<typeof setTimeout>>();

    const closeAllMenus = (forceCloseDesktop = false) => {
      if (toggleBtn) {
        toggleBtn.classList.remove("elementor-active");
        toggleBtn.setAttribute("aria-expanded", "false");
      }
      root.querySelectorAll("li.is-open").forEach((li) => li.classList.remove("is-open"));
      if (forceCloseDesktop && desktopNav) {
        desktopNav.classList.add("force-close");
        const active = document.activeElement;
        if (active instanceof HTMLElement && root.contains(active)) {
          active.blur();
        }
      }
    };

    const clearForceClose = () => {
      desktopNav?.classList.remove("force-close");
    };

    // Desktop hover-intent (260ms grace delay so moving diagonally into submenus never drops the dropdown)
    const hoverCleanups: Array<() => void> = [];
    if (desktopNav) {
      desktopNav.addEventListener("mouseleave", clearForceClose);
      hoverCleanups.push(() => desktopNav.removeEventListener("mouseleave", clearForceClose));

      const parentItems = Array.from(desktopNav.querySelectorAll<HTMLElement>("li.menu-item-has-children"));
      parentItems.forEach((li) => {
        const onEnter = () => {
          const existing = closeTimers.get(li);
          if (existing) {
            clearTimeout(existing);
            closeTimers.delete(li);
          }
          // Close sibling submenus at the same level immediately when moving to another category
          if (li.parentElement) {
            Array.from(li.parentElement.children).forEach((sib) => {
              if (sib !== li && sib instanceof HTMLElement) {
                const sibTimer = closeTimers.get(sib);
                if (sibTimer) {
                  clearTimeout(sibTimer);
                  closeTimers.delete(sib);
                }
                sib.classList.remove("is-open");
                sib.querySelectorAll("li.is-open").forEach((child) => child.classList.remove("is-open"));
              }
            });
          }
          li.classList.add("is-open");
        };

        const onLeave = () => {
          const existing = closeTimers.get(li);
          if (existing) clearTimeout(existing);
          const t = setTimeout(() => {
            li.classList.remove("is-open");
            li.querySelectorAll("li.is-open").forEach((child) => child.classList.remove("is-open"));
            closeTimers.delete(li);
          }, 260);
          closeTimers.set(li, t);
        };

        li.addEventListener("mouseenter", onEnter);
        li.addEventListener("mouseleave", onLeave);
        hoverCleanups.push(() => {
          const t = closeTimers.get(li);
          if (t) clearTimeout(t);
          li.removeEventListener("mouseenter", onEnter);
          li.removeEventListener("mouseleave", onLeave);
        });
      });
    }

    const handleToggleClick = (e: Event) => {
      e.preventDefault();
      e.stopPropagation();
      if (!toggleBtn) return;
      const next = !toggleBtn.classList.contains("elementor-active");
      toggleBtn.classList.toggle("elementor-active", next);
      toggleBtn.setAttribute("aria-expanded", next ? "true" : "false");
    };

    const handleToggleKeydown = (e: KeyboardEvent) => {
      if (e.key === "Enter" || e.key === " ") {
        handleToggleClick(e);
      }
    };

    // Handle submenu expansion on click (both mobile accordion and desktop click-to-pin)
    const handleNavClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;
      const link = target.closest("a") as HTMLAnchorElement | null;
      if (!link) return;

      const parentLi = link.parentElement;
      const href = link.getAttribute("href") || "";

      if (parentLi && parentLi.classList.contains("menu-item-has-children") && (href === "#" || href === "")) {
        e.preventDefault();
        e.stopPropagation();
        const wasOpen = parentLi.classList.contains("is-open");
        if (parentLi.parentElement) {
          Array.from(parentLi.parentElement.children).forEach((sib) => {
            if (sib !== parentLi) sib.classList.remove("is-open");
          });
        }
        parentLi.classList.toggle("is-open", !wasOpen);
        return;
      }

      if (href && href !== "#") {
        closeAllMenus(true);
      }
    };

    const handleOutsideClick = (e: MouseEvent) => {
      if (!root.contains(e.target as Node)) {
        closeAllMenus();
      }
    };

    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeAllMenus();
    };

    toggleBtn?.addEventListener("click", handleToggleClick);
    toggleBtn?.addEventListener("keydown", handleToggleKeydown);
    root.addEventListener("click", handleNavClick);
    document.addEventListener("click", handleOutsideClick);
    document.addEventListener("keydown", handleEsc);

    const alignMobileDropdown = () => {
      if (!mobileNav) return;
      const rect = mobileNav.parentElement?.getBoundingClientRect();
      if (rect) {
        mobileNav.style.left = `${-rect.left}px`;
        mobileNav.style.width = `${document.documentElement.clientWidth}px`;
      }
    };
    alignMobileDropdown();
    window.addEventListener("resize", alignMobileDropdown, { passive: true });

    return () => {
      hoverCleanups.forEach((fn) => fn());
      toggleBtn?.removeEventListener("click", handleToggleClick);
      toggleBtn?.removeEventListener("keydown", handleToggleKeydown);
      root.removeEventListener("click", handleNavClick);
      document.removeEventListener("click", handleOutsideClick);
      document.removeEventListener("keydown", handleEsc);
      window.removeEventListener("resize", alignMobileDropdown);
    };
  }, []);

  // Update active menu link whenever route changes
  useEffect(() => {
    const root = containerRef.current;
    if (!root) return;
    const links = root.querySelectorAll<HTMLAnchorElement>("a.elementor-item, a.elementor-sub-item");
    links.forEach((a) => {
      const href = a.getAttribute("href") || "";
      const isActive = href !== "#" && (href === pathname || (href !== "/" && pathname.startsWith(href)));
      a.classList.toggle("elementor-item-active", isActive);
    });
    const toggleBtn = root.querySelector<HTMLElement>(".elementor-menu-toggle");
    if (toggleBtn) {
      toggleBtn.classList.remove("elementor-active");
      toggleBtn.setAttribute("aria-expanded", "false");
    }
    root.querySelectorAll("li.is-open").forEach((li) => li.classList.remove("is-open"));
    const desktopNav = root.querySelector<HTMLElement>(".elementor-nav-menu--main");
    if (desktopNav) {
      desktopNav.classList.add("force-close");
      const removeForce = () => {
        desktopNav.classList.remove("force-close");
        desktopNav.removeEventListener("mousemove", removeForce);
        desktopNav.removeEventListener("mouseleave", removeForce);
      };
      // Wait briefly before allowing hover to re-open on the new page
      const timer = setTimeout(() => {
        desktopNav.addEventListener("mouseleave", removeForce);
        desktopNav.addEventListener("mousemove", removeForce, { once: true });
      }, 350);
      return () => {
        clearTimeout(timer);
        desktopNav.removeEventListener("mouseleave", removeForce);
        desktopNav.removeEventListener("mousemove", removeForce);
      };
    }
  }, [pathname]);

  return (
    <div
      ref={containerRef}
      suppressHydrationWarning
      dangerouslySetInnerHTML={headerHtml}
    />
  );
}
