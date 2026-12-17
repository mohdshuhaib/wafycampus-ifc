import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const viewport: Viewport = {
  themeColor: "#064e3b",
};

export const metadata: Metadata = {
  metadataBase: new URL("https://wafycampus-ifc.vercel.app"),
  title: "2nd International Fiqh Conference | Wafy Campus Kalikavu",
  description:
    "Official portal of the 2nd International Fiqh Conference organized by the Department of Shari'ah, Wafy Campus, Kalikavu, Kerala, India (January 29–30, 2027). Theme: Application of Maqāṣid al-Shari'ah in Technology, Finance, and Sustainable Development.",
  keywords: [
    "International Fiqh Conference",
    "2nd International Fiqh Conference",
    "IFC Season 2",
    "Wafy Campus Kalikavu",
    "Department of Shari'ah",
    "Maqasid al-Shari'ah",
    "Usrah",
    "Muamalah",
    "Islamic Finance",
    "CIC Wafy"
  ],
  manifest: "/manifest.json",
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/icon1.png", type: "image/png" },
      { url: "/web-app-manifest-192x192.png", sizes: "192x192", type: "image/png" },
      { url: "/web-app-manifest-512x512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [
      { url: "/apple-icon.png", type: "image/png" },
    ],
    shortcut: ["/favicon.ico"],
  },
  openGraph: {
    title: "2nd International Fiqh Conference | Wafy Campus Kalikavu",
    description:
      "Application of Maqāṣid al-Shari'ah in Technology, Finance, and Sustainable Development — January 29–30, 2027 at Wafy Campus, Kalikavu, Kerala, India.",
    images: [
      {
        url: "/logo.png",
        width: 512,
        height: 512,
        alt: "International Fiqh Conference - Wafy Campus Kalikavu Logo",
      },
    ],
  },
  twitter: {
    card: "summary",
    title: "2nd International Fiqh Conference | Wafy Campus Kalikavu",
    description:
      "Application of Maqāṣid al-Shari'ah in Technology, Finance, and Sustainable Development — January 29–30, 2027.",
    images: ["/logo.png"],
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#f5f5f7] text-[#1d1d1f] selection:bg-[#059669] selection:text-white">
        {children}
      </body>
    </html>
  );
}
