// "use client";
import { Inter } from "next/font/google";
import "./globals.css";
import AppProviders from "@/components/providers";


const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inter",
});

export const metadata = {
  title: {
      template: "ZenseAI.Data - Platform",
    default: "ZenseAI.Data - Platform",
  },
  description: "Advanced AI-powered data engineering platform for modern data teams",
  keywords: ["AI", "Data Engineering", "Analytics", "Machine Learning", "ETL", "Data Pipeline"],
  authors: [{ name: "ZenseAI.Data" }],
  creator: "ZenseAI.Data",
  publisher: "ZenseAI.Data",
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
    type: "website",
    locale: "en_US",
    url: "https://ai-infused-de.com",
    title: "ZenseAI.Data Platform",
    description: "Advanced AI-powered data engineering platform for modern data teams",
    siteName: "ZenseAI.Data",
  },
  twitter: {
    card: "summary_large_image",
    title: "ZenseAI.Data Platform",
    description: "Advanced AI-powered data engineering platform for modern data teams",
  },
};



export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.className} min-h-screen bg-background text-foreground font-sans antialiased`}>
        <AppProviders>
          {children}
        </AppProviders>
      </body>
    </html>
  );
}
