import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { AuthProvider } from "@/components/AuthProvider";
import AccountAccessGate from "@/components/AccountAccessGate";
import ListenProvider from "@/components/listen/ListenControl";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "SpectorStudios | Film Training & Career Platform",
  description:
    "The film industry platform for creators. Build your profile, earn certifications, and connect with opportunities.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased min-h-screen flex flex-col`}
      >
        <AuthProvider>
          <AccountAccessGate>
            <ListenProvider>
              <Navbar />
              <div className="flex-1 w-full">{children}</div>
              <Footer />
            </ListenProvider>
          </AccountAccessGate>
        </AuthProvider>
      </body>
    </html>
  );
}
