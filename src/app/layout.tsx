import type { Metadata } from "next";
import { Figtree } from "next/font/google";
import "./globals.css";
import { SiteShell } from "@/components/SiteShell";

const figtree = Figtree({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-figtree",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://halo32dentistry.com"),
  title: "Dentist in Kharadi, Pune | Dental Clinic | Halo32 Dentistry",
  description:
    "Halo32 Dentistry in Kharadi, Pune — Microscope & Laser Root Canal, Guided Implants, Digital Smile Design, Veneers, Clear Aligners & Full Mouth Rehabilitation led by Dr. Saurabh Pawar.",
  icons: {
    icon: "/images/Halo-32-Dentistry-Favicon-V2.webp",
    apple: "/images/Halo-32-Dentistry-Favicon-V2.webp",
  },
  openGraph: {
    title: "Dentist in Kharadi, Pune | Dental Clinic | Halo32 Dentistry",
    description:
      "Smiles That Win. Microscopic precision, laser-led care, and digitally planned dentistry in Kharadi, Pune.",
    images: ["/images/Halo-32-Dentistry-Thumbnail.png"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en-US" className={figtree.variable}>
      <body className="wp-singular page-template-default page wp-custom-logo wp-embed-responsive wp-theme-hello-elementor hello-elementor-default elementor-default elementor-kit-6 elementor-page elementor-page-2718">
        <SiteShell>{children}</SiteShell>
      </body>
    </html>
  );
}
