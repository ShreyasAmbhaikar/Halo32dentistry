import type { Metadata } from "next";
import { DentalTourismClient } from "@/components/dental-tourism/DentalTourismClient";

export const metadata: Metadata = {
  title: "Dental Tourism in Pune | Halo32 Dentistry, Kharadi",
  description:
    "World-class dental tourism in Pune, India. Digitally planned implants, smile makeovers, veneers, and full mouth rehabilitation with dedicated travel coordination at Halo32 Dentistry.",
};

export default function DentalTourismPage() {
  return <DentalTourismClient />;
}
