import fs from "fs";
import path from "path";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import manifest from "@/data/subpages/_manifest.json";
import { SubpageClient, type SubpageData } from "@/components/subpages/SubpageClient";

type ManifestEntry = {
  kind: "treatment" | "post";
  title: string;
  description: string;
  templateId: string;
  htmlLen: number;
  cssLen: number;
};

const MANIFEST = manifest as Record<string, ManifestEntry>;

function loadSubpage(slug: string): SubpageData | null {
  if (!MANIFEST[slug]) return null;
  const filePath = path.join(process.cwd(), "src", "data", "subpages", `${slug}.json`);
  if (!fs.existsSync(filePath)) return null;
  return JSON.parse(fs.readFileSync(filePath, "utf8")) as SubpageData;
}

export async function generateStaticParams() {
  return Object.keys(MANIFEST).map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const entry = MANIFEST[slug];
  if (!entry) {
    return { title: "Halo32 Dentistry, Kharadi, Pune" };
  }
  return {
    title: entry.title,
    description: entry.description || `${entry.title} at Halo32 Dentistry, Kharadi, Pune.`,
  };
}

export default async function TreatmentOrBlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const data = loadSubpage(slug);
  if (!data) notFound();
  return <SubpageClient data={data} />;
}
