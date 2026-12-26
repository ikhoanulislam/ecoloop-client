import MobileNavigation from "@/components/layout/mobile-navigation";
import "../styles/design-system.css";
import ScrollProgress from "@/components/animations/scroll-progress";
import EcoAIChatbot from "@/components/chatbot/eco-ai-chatbot";
import { Toaster } from "sonner";
import type { Metadata } from "next";
import { Geist } from "next/font/google";
import "./globals.css";

const geist = Geist({
  subsets: ["latin"],
  variable: "--font-geist",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "EcoLoop | Smart Waste Collection & Recycling",
    template: "%s | EcoLoop",
  },
  description:
    "Smart waste collection, responsible recycling and a cleaner future.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${geist.variable} antialiased`}>
        {children}
        <Toaster richColors position="top-right" />
        <EcoAIChatbot />
      <ScrollProgress />
<MobileNavigation />
</body>
    </html>
  );
}





