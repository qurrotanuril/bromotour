import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Inter, Playfair_Display } from "next/font/google";
import "./globals.css";

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-plus-jakarta-sans",
});

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inter",
});

const playfair = Playfair_Display({
  subsets: ["latin"],
  style: ["normal", "italic"],
  display: "swap",
  variable: "--font-playfair",
});

const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "https://mountbromotrip.com";

export const metadata: Metadata = {
  metadataBase: new URL(baseUrl),
  title: {
    default: "Mount Bromo Trip | Cinematic Sunrise Tours & 4WD Jeep Expeditions",
    template: "%s | Mount Bromo Trip",
  },
  description:
    "Curated Mount Bromo sunrise tours, 4WD Land Cruiser jeep expeditions across the Sea of Sand, Savanna Teletubbies, Penanjakan viewpoint, and Madakaripura Waterfall in East Java.",
  keywords: [
    "Mount Bromo tour",
    "Mount Bromo sunrise",
    "Bromo 4WD jeep tour",
    "Sea of Sand Bromo",
    "Penanjakan viewpoint",
    "Savanna Teletubbies Bromo",
    "Madakaripura Waterfall",
    "East Java adventure travel",
    "Bromo private tour",
    "Tengger caldera expedition",
  ],
  authors: [{ name: "Mount Bromo Trip" }],
  creator: "Mount Bromo Trip",
  publisher: "Mount Bromo Trip",
  icons: {
    icon: [
      { url: "/images/brand/bromo-favicon.svg", type: "image/svg+xml" },
      { url: "/images/brand/bromo-favicon.png", type: "image/png", sizes: "512x512" },
    ],
    apple: [
      { url: "/images/brand/bromo-favicon.png", type: "image/png", sizes: "512x512" },
    ],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  openGraph: {
    title: "Mount Bromo Trip | Cinematic Sunrise Tours & 4WD Jeep Expeditions",
    description:
      "Witness breathtaking golden sunrises, vast volcanic seas of sand, and unforgettable 4WD jeep adventures in the heart of East Java.",
    url: baseUrl,
    siteName: "Mount Bromo Trip",
    images: [
      {
        url: `${baseUrl}/images/bromo/bromo-hero-sunrise.jpg`,
        width: 1200,
        height: 630,
        alt: "Mount Bromo Golden Sunrise Expedition in East Java",
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Mount Bromo Trip | Cinematic Sunrise Tours & 4WD Jeep Expeditions",
    description:
      "Premium Mount Bromo sunrise tours with 4WD Land Cruiser jeeps, licensed local guides, and hotel pickup across East Java.",
    images: [`${baseUrl}/images/bromo/bromo-hero-sunrise.jpg`],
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
      className={`${plusJakartaSans.variable} ${inter.variable} ${playfair.variable}`}
      data-scroll-behavior="smooth"
      suppressHydrationWarning
    >
      <body className="font-sans text-secondary-950 bg-secondary-50 min-h-screen flex flex-col antialiased">
        {children}
      </body>
    </html>
  );
}
