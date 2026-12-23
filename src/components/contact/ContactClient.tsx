"use client";

import React, { useEffect, useRef } from "react";
import pagesMarkup from "@/data/pages-markup.json";
import "@/styles/contact.css";

export function ContactClient() {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const forms = Array.from(root.querySelectorAll<HTMLFormElement>("form.elementor-form"));
    const cleanups: Array<() => void> = [];

    forms.forEach((form) => {
      const onSubmit = (e: SubmitEvent) => {
        e.preventDefault();
        if (!form.checkValidity()) {
          form.reportValidity();
          return;
        }
        let msg = form.querySelector<HTMLElement>(".h32-form-success");
        if (!msg) {
          msg = document.createElement("div");
          msg.className = "h32-form-success";
          msg.style.cssText =
            "margin-top:16px;padding:14px 18px;border-radius:14px;background:rgba(193,171,139,0.2);border:1px solid #C1AB8B;color:#231F20;font-weight:500;font-size:15px;";
          form.appendChild(msg);
        }
        msg.textContent =
          "Thank you for reaching out to Halo32 Dentistry! Our clinic team will contact you shortly.";
        form.reset();
      };
      form.addEventListener("submit", onSubmit);
      cleanups.push(() => form.removeEventListener("submit", onSubmit));
    });

    return () => {
      cleanups.forEach((fn) => fn());
    };
  }, []);

  return (
    <div
      ref={rootRef}
      dangerouslySetInnerHTML={{ __html: pagesMarkup.pages.contact }}
    />
  );
}
