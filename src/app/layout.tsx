import type { Metadata, Viewport } from "next";
import { DM_Sans, DM_Serif_Display } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";

const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
});

const dmSerif = DM_Serif_Display({
  variable: "--font-dm-serif",
  subsets: ["latin"],
  weight: "400",
});

export const metadata: Metadata = {
  title: "Ukay — Curated Thrift Marketplace",
  description: "Discover unique secondhand fashion from ukay-ukay vendors across the Philippines. Buy and sell pre-loved clothing, shoes, bags, and accessories.",
  openGraph: {
    title: "Ukay — Curated Thrift Marketplace",
    description: "Discover unique secondhand fashion from ukay-ukay vendors across the Philippines.",
    type: "website",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  themeColor: "#92400e",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${dmSans.variable} ${dmSerif.variable} font-sans antialiased bg-stone-50 text-stone-900`}
      >
        <main className="pb-16">
          {children}
        </main>
        <Navbar />
      </body>
    </html>
  );
}
