import type { Metadata } from "next";
import { PhoneStudio } from "@/components/phone-studio";

export const metadata: Metadata = { title: "Rolu — phone preview", robots: { index: false, follow: false } };

export default function PhonePreview() {
  return <PhoneStudio />;
}
