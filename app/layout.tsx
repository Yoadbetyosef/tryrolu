import type { Metadata, Viewport } from "next";
import { BODY_ATTRS } from "@/lib/site-config";
import "./globals.css";

export const metadata: Metadata = {
  title: "Rolu · The best of you, prescribed.",
  description:
    "Weight loss, hormones and more. Prescribed online by licensed doctors, delivered to your door.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <head>
        {["SupremeLLWeb-Regular", "PPSupplyMono-Light", "soehne-breit-buch"].map((f) => (
          <link key={f} rel="preload" as="font" type="font/woff2" crossOrigin="anonymous" href={`/assets/fonts/${f}.woff2`} />
        ))}
      </head>
      <body {...BODY_ATTRS}>{children}</body>
    </html>
  );
}
