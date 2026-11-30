import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/lib/auth-context";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Farmer Procurement Management System (SIH)",
  description:
    "National e-Procurement Portal for Farmers featuring Pincode-Based Load Balancing, Transparent MSP Grain Intake, Digital Quality Testing, Automated Weighbridge, and Direct Bank Transfers (DBT via PFMS).",
  keywords: [
    "Farmer Procurement Management System (SIH)",
    "Smart India Hackathon",
    "MSP Procurement",
    "Kisan Mandi Slot Booking",
    "Grain Procurement",
    "DBT PFMS",
  ],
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
      <body className="min-h-full flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
