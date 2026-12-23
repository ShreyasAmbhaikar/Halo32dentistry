import type { Metadata } from "next";
import { BlogClient } from "@/components/blog/BlogClient";

export const metadata: Metadata = {
  title: "Dental Care Blog | Halo32 Dentistry, Kharadi, Pune",
  description:
    "Insights on microscopic dentistry, clear aligners vs braces, laser teeth whitening, guided implants, and preventive oral care from Halo32 Dentistry.",
};

export default function BlogPage() {
  return <BlogClient />;
}
