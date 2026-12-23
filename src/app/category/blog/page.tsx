import type { Metadata } from "next";
import { BlogClient } from "@/components/blog/BlogClient";

export const metadata: Metadata = {
  title: "Dental Care Blog | Halo32 Dentistry, Kharadi, Pune",
  description:
    "Explore dental care guides, microscopic dentistry insights, and oral health articles from Halo32 Dentistry, Kharadi, Pune.",
};

export default function BlogCategoryPage() {
  return <BlogClient />;
}
