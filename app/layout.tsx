import type { Metadata } from "next";
import { Geist, Geist_Mono, Cormorant_Garamond, Playfair_Display } from "next/font/google";
import "./css/euclid-circular-a-font.css";
import "./globals.css";
import { Toaster } from "../components/ui/toaster";
import { SessionProvider } from "next-auth/react";
import { BagProvider } from "../components/BagProvider";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  display: "swap",
});

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "The Saar Studio | Sakshi Tiwari (@my_artisticheart)",
  description: "Original Paintings & Fine Art Prints by artist Sakshi Tiwari (@my_artisticheart) at The Saar Studio.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <SessionProvider>
        <body
          className={`${geistSans.variable} ${geistMono.variable} ${cormorant.variable} ${playfair.variable} antialiased bg-[#FAF8F5] text-[#141413]`}
        >
          <BagProvider>
            {children}
            <Toaster />
          </BagProvider>
        </body>
      </SessionProvider>
    </html>
  );
}
