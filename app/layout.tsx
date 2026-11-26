import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { ClerkProvider } from "@clerk/nextjs";
import Footer from "@/components/Footer"
import Header from "@/components/Header"
import QuoteCart from "@/components/QuoteCart"
import CountryPopup from "@/components/CountryPopup"
import FloatingContact from "@/components/FloatingContact"
import HideOnZubair from "@/components/HideOnZubair"
import SmoothScroll from "@/components/SmoothScroll"

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://combaxxfitness.com").replace(/\/$/, "")

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Combaxx Fitness | Commercial Gym Equipment",
    template: "%s | Combaxx Fitness",
  },
  description:
    "Premium commercial gym equipment engineered for performance facilities — strength systems, racks, benches, and more.",
  icons: {
    icon: [
      { url: "/images/combaxx-fav.webp", type: "image/webp" },
    ],
  },
  alternates: {
    canonical: "/",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <ClerkProvider publishableKey={process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY || "pk_test_aW5ub2NlbnQtbW9jY2FzaW4tNTMuY2xlcmsuYWNjb3VudHMuZGV2JA"}>
      <html lang="en">
        <body
          className={`${geistSans.variable} ${geistMono.variable} antialiased`}
        >
          <SmoothScroll>
            <HideOnZubair>
              <Header />
            </HideOnZubair>
            {children}
            <HideOnZubair>
              <Footer />
              <QuoteCart />
              <CountryPopup />
              <FloatingContact />
            </HideOnZubair>
          </SmoothScroll>
        </body>
      </html>
    </ClerkProvider>
  );
}
