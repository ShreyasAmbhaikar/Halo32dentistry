import type { Metadata } from "next";
import { GalleryClient } from "@/components/gallery/GalleryClient";

export const metadata: Metadata = {
  title: "Clinic Gallery | Halo32 Dentistry, Kharadi, Pune",
  description:
    "Explore the calm, architecturally designed dental suites and operating technology at Halo32 Dentistry, Kharadi, Pune.",
};

export default function GalleryPage() {
  return <GalleryClient />;
}
