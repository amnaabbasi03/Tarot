import type { Metadata } from "next";
import { Josefin_Sans } from "next/font/google";
import "./globals.css";
import ScreenLayout from "@/components/ScreenLayout";
import { DeviceProvider } from "@/lib/DeviceContext";
import { ModalProvider } from "@/lib/ModalContext";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
const josefinSans = Josefin_Sans({
  subsets: ["latin"],
  weight: ["100", "200", "300", "400", "500", "600", "700"],
  variable: "--font-josefin",
});

export const metadata: Metadata = {
  title: "Aura - AI Tarot Reading",
  description: "Your intuition meets AI wisdom",
  icons: {
    icon: "/favIcon.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${josefinSans.variable} antialiased`} suppressHydrationWarning>
        <DeviceProvider>
          <ModalProvider>
            <ScreenLayout showLogo={true} showHeader={false}>
              {children}
            </ScreenLayout>
          </ModalProvider>
        </DeviceProvider>
        <ToastContainer />
      </body>
    </html>
  );
}
