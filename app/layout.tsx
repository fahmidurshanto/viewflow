import type { Metadata } from "next";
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

import { Toaster } from 'sonner';

export const metadata: Metadata = {
  title: "ViewFlow | Premier Real Estate CRM & Viewing Calendar",
  description: "Next-generation Real Estate CRM with visual viewing calendar, automated lead pipelines, double-booking prevention, and client booking portal.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        {children}
        <Toaster richColors position="top-right" closeButton />
              <script src="https://vibe96.com/js/v96-demo.js" defer></script>
      </body>
    </html>
  );
}
