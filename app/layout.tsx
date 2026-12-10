import type { Metadata } from "next";
import { Inter, Rethink_Sans } from "next/font/google";
import "./globals.css";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";

const sans = Inter({
  variable: "--font-sans-ui",
  subsets: ["latin"],
});

const display = Rethink_Sans({
  variable: "--font-display-ui",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "BestSearch — Build Without Limits",
  description:
    "The industrial-grade design system for builders who don't compromise.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`h-full ${sans.variable} ${display.variable}`} suppressHydrationWarning>
      <body
        className={`font-grotesk h-full bg-background overflow-x-hidden`}
        suppressHydrationWarning
      >
        <Navbar />
        {children}
        <Footer />
      </body>
    </html>
  );
}
