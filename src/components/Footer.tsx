"use client";

import React, { useMemo } from "react";
import pagesMarkup from "@/data/pages-markup.json";

export function Footer() {
  const footerHtml = useMemo(() => ({ __html: pagesMarkup.footer }), []);
  return (
    <div
      className="h32-footer-shell"
      suppressHydrationWarning
      dangerouslySetInnerHTML={footerHtml}
    />
  );
}
