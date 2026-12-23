"use client";

import React, { createContext, useContext, useState, useCallback, useEffect } from "react";
import { useRouter } from "next/navigation";

interface BookingModalContextValue {
  isOpen: boolean;
  openBooking: () => void;
  closeBooking: () => void;
}

const BookingModalContext = createContext<BookingModalContextValue>({
  isOpen: false,
  openBooking: () => {},
  closeBooking: () => {},
});

export function useBookingModal() {
  return useContext(BookingModalContext);
}

export function BookingModalProvider({ children }: { children: React.ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const router = useRouter();

  const openBooking = useCallback(() => setIsOpen(true), []);
  const closeBooking = useCallback(() => setIsOpen(false), []);

  // Global delegated handler for booking triggers & SPA internal navigation inside static Elementor markup
  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;

      const anchor = target.closest("a") as HTMLAnchorElement | null;
      if (!anchor) return;

      const href = anchor.getAttribute("href") || "";

      // Booking modal trigger
      if (
        anchor.hasAttribute("data-booking-trigger") ||
        href === "#book-appointment" ||
        href.includes("#book-appointment") ||
        href.includes("elementor-action")
      ) {
        e.preventDefault();
        openBooking();
        return;
      }

      // Skip special links (external, tel, mailto, empty #, modifier keys, gallery lightbox)
      if (
        e.metaKey ||
        e.ctrlKey ||
        e.shiftKey ||
        e.altKey ||
        anchor.target === "_blank" ||
        href === "" ||
        href === "#" ||
        href.startsWith("tel:") ||
        href.startsWith("mailto:") ||
        href.startsWith("http://") ||
        href.startsWith("https://") ||
        href.startsWith("/images/") ||
        anchor.hasAttribute("data-elementor-open-lightbox")
      ) {
        return;
      }

      // Internal route -> Next.js App Router client navigation
      if (href.startsWith("/")) {
        e.preventDefault();
        router.push(href);
      }
    };

    document.addEventListener("click", handleClick);
    return () => document.removeEventListener("click", handleClick);
  }, [openBooking, router]);

  return (
    <BookingModalContext.Provider value={{ isOpen, openBooking, closeBooking }}>
      {children}
    </BookingModalContext.Provider>
  );
}
