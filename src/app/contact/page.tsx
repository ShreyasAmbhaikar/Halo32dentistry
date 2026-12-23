import type { Metadata } from "next";
import { ContactClient } from "@/components/contact/ContactClient";

export const metadata: Metadata = {
  title: "Contact Halo32 Dentistry | Riverfront Rd, Kharadi, Pune",
  description:
    "Visit Halo32 Dentistry at Office No. 203, GSV Vertica, Riverfront Rd, Kharadi, Pune. Call +91 95196 35751 or book your dental consultation online.",
};

export default function ContactPage() {
  return <ContactClient />;
}
