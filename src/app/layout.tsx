import type { Metadata } from "next";
import { Atkinson_Hyperlegible, Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { AuthProvider } from "@/components/AuthProvider";
import AccountAccessGate from "@/components/AccountAccessGate";
import ListenProvider from "@/components/listen/ListenControl";
import DyslexiaProvider from "@/components/dyslexia/DyslexiaMode";
import ReadingDock from "@/components/reading/ReadingDock";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const dyslexiaFont = Atkinson_Hyperlegible({
  variable: "--font-dyslexia",
  subsets: ["latin"],
  weight: ["400", "700"],
});

export const metadata: Metadata = {
  title: "Spector Studios | Film Training & Career Platform",
  description:
    "The film industry platform for creators. Build your profile, complete training, and connect with opportunities.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{if(localStorage.getItem("ss-dyslexia-mode")==="1")document.documentElement.classList.add("dyslexia-mode")}catch(e){}})();`,
          }}
        />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} ${dyslexiaFont.variable} antialiased min-h-screen flex flex-col`}
      >
        <AuthProvider>
          <AccountAccessGate>
            <DyslexiaProvider>
              <ListenProvider>
                <Navbar />
                <div className="flex-1 w-full">{children}</div>
                <Footer />
                <ReadingDock />
              </ListenProvider>
            </DyslexiaProvider>
          </AccountAccessGate>
        </AuthProvider>
      </body>
    </html>
  );
}
