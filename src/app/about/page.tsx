import type { Metadata } from "next";
import { AboutClient } from "@/components/about/AboutClient";

export const metadata: Metadata = {
  title: "About Halo32 Dentistry | Dr. Saurabh Pawar, Kharadi",
  description:
    "Meet Dr. Saurabh Pawar and the specialist team at Halo32 Dentistry in Kharadi, Pune. Precision microscopic dentistry, advanced technology, and calm patient-first care.",
};

export default function AboutPage() {
  return <AboutClient />;
}
