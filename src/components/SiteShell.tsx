"use client";

import React from "react";
import { BookingModalProvider } from "./BookingModalContext";
import { Header } from "./Header";
import { Footer } from "./Footer";
import { BookingModal } from "./BookingModal";
import { FloatingContactButtons } from "./FloatingContactButtons";

export function SiteShell({ children }: { children: React.ReactNode }) {
  return (
    <BookingModalProvider>
      <Header />
      <main id="content" className="site-main">
        {children}
      </main>
      <Footer />
      <FloatingContactButtons />
      <BookingModal />
    </BookingModalProvider>
  );
}
