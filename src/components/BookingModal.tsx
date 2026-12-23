"use client";

import React, { useEffect, useState } from "react";
import { useBookingModal } from "./BookingModalContext";

export function BookingModal() {
  const { isOpen, closeBooking } = useBookingModal();
  const [submitted, setSubmitted] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    email: "",
    date: "",
    time: "",
  });

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeBooking();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [isOpen, closeBooking]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  const handleClose = () => {
    setSubmitted(false);
    setFormData({ name: "", phone: "", email: "", date: "", time: "" });
    closeBooking();
  };

  return (
    <div
      className="fixed inset-0 z-[99999] flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="h32-booking-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) handleClose();
      }}
    >
      <div className="h32-booking-panel relative w-full max-w-[640px] max-h-[92vh] overflow-y-auto rounded-[40px] bg-[#231F20] p-7 sm:p-9 shadow-[0_32px_90px_rgba(0,0,0,0.6)] border border-[#C1AB8B]/30">
        <button
          type="button"
          onClick={handleClose}
          aria-label="Close appointment dialog"
          className="absolute top-5 right-5 flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-[#DFD5C7] transition hover:bg-[#C1AB8B] hover:text-[#231F20] cursor-pointer"
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path d="M2 2L14 14M14 2L2 14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </button>

        {/* Exact Elementor 4340 Header Row */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5 sm:gap-[30px] mb-7 pr-8">
          <div className="w-[72px] sm:w-[20%] shrink-0">
            <img
              src="/images/Halo32_Logo_Metallic-Gold_White_optimized.svg"
              alt="Halo32 Dentistry logo"
              className="w-full h-auto"
            />
          </div>
          <div className="sm:border-l sm:border-[#C1AB8B] sm:pl-[30px] flex flex-col gap-2">
            <h2
              id="h32-booking-title"
              className="text-[26px] sm:text-[30px] font-semibold tracking-[-1px] text-[#DFD5C7] leading-tight m-0"
            >
              Reserve Your Appointment
            </h2>
            <p className="text-[15px] sm:text-[16px] text-[#DFD5C7]/80 leading-relaxed m-0">
              Every great smile begins with a conversation. Book your consultation at Halo32 and take the next step
              towards personalised dental care.
            </p>
          </div>
        </div>

        {submitted ? (
          <div className="rounded-[24px] bg-[#C1AB8B]/15 border border-[#C1AB8B]/40 p-7 text-center">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-[#C1AB8B] text-[#231F20]">
              <svg width="26" height="26" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M5 13l4 4L19 7" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            <h3 className="text-[22px] font-semibold text-[#DFD5C7] mb-2">Appointment Request Received</h3>
            <p className="text-[15px] text-[#DFD5C7]/85 mb-6">
              Thank you, {formData.name || "there"}. Our patient coordinator at Halo32 Dentistry will contact you shortly
              to confirm your consultation slot.
            </p>
            <button
              type="button"
              onClick={handleClose}
              className="inline-flex items-center justify-center rounded-full bg-[#C1AB8B] px-7 py-3 text-[15px] font-semibold text-[#231F20] transition hover:bg-[#DFD5C7] cursor-pointer"
            >
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="elementor-form flex flex-col gap-3">
            <div>
              <label htmlFor="h32-book-name" className="sr-only">
                Full Name
              </label>
              <input
                id="h32-book-name"
                type="text"
                required
                placeholder="Full Name"
                value={formData.name}
                onChange={(e) => setFormData((p) => ({ ...p, name: e.target.value }))}
                className="w-full rounded-[14px] bg-white px-4 py-3 text-[15px] text-[#231F20] placeholder-[#231F20]/55 outline-none focus:ring-2 focus:ring-[#C1AB8B]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="h32-book-phone" className="sr-only">
                  Phone
                </label>
                <input
                  id="h32-book-phone"
                  type="tel"
                  required
                  placeholder="Phone"
                  value={formData.phone}
                  onChange={(e) => setFormData((p) => ({ ...p, phone: e.target.value }))}
                  className="w-full rounded-[14px] bg-white px-4 py-3 text-[15px] text-[#231F20] placeholder-[#231F20]/55 outline-none focus:ring-2 focus:ring-[#C1AB8B]"
                />
              </div>
              <div>
                <label htmlFor="h32-book-email" className="sr-only">
                  Email
                </label>
                <input
                  id="h32-book-email"
                  type="email"
                  required
                  placeholder="Email"
                  value={formData.email}
                  onChange={(e) => setFormData((p) => ({ ...p, email: e.target.value }))}
                  className="w-full rounded-[14px] bg-white px-4 py-3 text-[15px] text-[#231F20] placeholder-[#231F20]/55 outline-none focus:ring-2 focus:ring-[#C1AB8B]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="h32-book-date" className="sr-only">
                  Date
                </label>
                <input
                  id="h32-book-date"
                  type="date"
                  value={formData.date}
                  onChange={(e) => setFormData((p) => ({ ...p, date: e.target.value }))}
                  className="w-full rounded-[14px] bg-white px-4 py-3 text-[15px] text-[#231F20] outline-none focus:ring-2 focus:ring-[#C1AB8B]"
                />
              </div>
              <div>
                <label htmlFor="h32-book-time" className="sr-only">
                  Time
                </label>
                <input
                  id="h32-book-time"
                  type="time"
                  value={formData.time}
                  onChange={(e) => setFormData((p) => ({ ...p, time: e.target.value }))}
                  className="w-full rounded-[14px] bg-white px-4 py-3 text-[15px] text-[#231F20] outline-none focus:ring-2 focus:ring-[#C1AB8B]"
                />
              </div>
            </div>

            <button
              type="submit"
              className="mt-2 w-full rounded-[14px] bg-[#C1AB8B] py-3.5 text-[16px] font-semibold text-[#231F20] transition hover:bg-[#DFD5C7] cursor-pointer"
            >
              Send
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
