import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Script from "next/script";
import "./globals.css";
import { ClerkProvider } from "@clerk/nextjs";
import Footer from "@/components/Footer"
import Header from "@/components/Header"
import QuoteCart from "@/components/QuoteCart"
import CountryPopup from "@/components/CountryPopup"
import FloatingContact from "@/components/FloatingContact"
import HideOnZubair from "@/components/HideOnZubair"
import SmoothScroll from "@/components/SmoothScroll"
import { getSiteUrl } from "@/lib/pageSeo"

const GTM_ID = "GTM-KDH3TBX8"

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const siteUrl = getSiteUrl()
const defaultTitle = "Combaxx Fitness | Commercial Gym Equipment"
const defaultDescription =
  "Premium commercial gym equipment engineered for performance facilities — strength systems, racks, benches, and more."
const defaultOgImage = `${siteUrl}/images/hero-section-slide-1.webp`

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: defaultTitle,
    template: "%s | Combaxx Fitness",
  },
  description: defaultDescription,
  icons: {
    icon: [
      { url: "/images/combaxx-fav.webp", type: "image/webp" },
    ],
  },
  openGraph: {
    title: defaultTitle,
    description: defaultDescription,
    url: siteUrl,
    siteName: "Combaxx Fitness",
    type: "website",
    locale: "en_US",
    images: [
      {
        url: defaultOgImage,
        width: 1200,
        height: 630,
        alt: "Combaxx Fitness commercial gym equipment",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: defaultTitle,
    description: defaultDescription,
    images: [defaultOgImage],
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
          <Script id="gtm-datalayer" strategy="beforeInteractive">
            {`
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('js', new Date());
            `}
          </Script>
          <Script
            id="gtm-script"
            src={`https://www.googletagmanager.com/gtm.js?id=${GTM_ID}`}
            strategy="afterInteractive"
            async
          />
          <Script id="microsoft-clarity" strategy="afterInteractive">
            {`
              (function(c,l,a,r,i,t,y){
                c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
                t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
                y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
              })(window, document, "clarity", "script", "zkp126few5");
            `}
          </Script>
          <noscript>
            <iframe
              src={`https://www.googletagmanager.com/ns.html?id=${GTM_ID}`}
              height="0"
              width="0"
              style={{ display: "none", visibility: "hidden" }}
              title="Google Tag Manager"
            />
          </noscript>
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
