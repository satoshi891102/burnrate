import type { Metadata } from "next";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://burnrate-seven.vercel.app"),
  title: "BurnRate — How Much Is This Meeting Costing?",
  description: "Watch the money tick away in real-time. Add attendees, start the timer, get a receipt. This meeting could've been an email.",
  keywords: ["meeting cost calculator", "meeting timer", "meeting productivity", "meeting ROI"],
  openGraph: {
    title: "BurnRate — This Meeting Could've Been an Email",
    description: "Watch the money tick away in real-time. Add attendees, start the timer, share the receipt.",
    url: "https://burnrate-seven.vercel.app",
    siteName: "BurnRate",
    type: "website",
    images: [{ url: "/api/og", width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    title: "BurnRate — This Meeting Could've Been an Email",
    description: "Watch the money tick away in real-time. Share the receipt.",
    images: ["/api/og"],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@300;400;500;600;700;800&family=Inter:wght@300;400;500;600;700;800;900&display=swap" rel="stylesheet" />
      </head>
      <body className="antialiased bg-[#0a0a0a] text-white" style={{ fontFamily: "'Inter', system-ui, sans-serif" }}>
        {children}
        <Analytics />
      </body>
    </html>
  );
}
