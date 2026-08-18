import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { ToastProvider } from "@/components/ui/toast";
import { AuthProvider } from "@/components/auth/auth-provider";
import { GithubPagesRedirectHandler } from "@/components/github-pages-redirect";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata: Metadata = {
  title: "VANTA — Your Interactive Internet Space",
  description:
    "Create a personal profile that's more than a list of links. Build your own corner of the internet with music, scenes, interactive widgets, and more.",
  keywords: [
    "personal profile",
    "bio page",
    "discord profile",
    "vanta",
    "profile builder",
    "music player",
    "interactive profile",
  ],
  openGraph: {
    title: "VANTA — Your Interactive Internet Space",
    description:
      "Create a personal profile that's more than a list of links.",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "VANTA — Your Interactive Internet Space",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="bg-[#0a0a12] text-white antialiased">
        <GithubPagesRedirectHandler />
        <AuthProvider>
          <ToastProvider>{children}</ToastProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
