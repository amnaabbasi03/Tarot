import type { Metadata } from "next";
import { Josefin_Sans, Quicksand, Pirata_One, Noto_Sans } from "next/font/google";
import "./globals.css";
import ScreenLayout from "@/components/ScreenLayout";
import { DeviceProvider } from "@/lib/DeviceContext";
import { ModalProvider } from "@/lib/ModalContext";
import { QuotaProvider } from "@/lib/QuotaContext";
import { AuthProvider } from "@/lib/AuthContext";
import ClientToast from "@/components/ClientToast";

const josefinSans = Josefin_Sans({
  subsets: ["latin"],
  weight: ["100", "200", "300", "400", "500", "600", "700"],
  variable: "--font-josefin",
});
const quicksand = Quicksand({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  display: "swap",
  variable: "--font-quicksand",
});

const pirataOne = Pirata_One({
  subsets: ["latin"],
  weight: ["400"],
  display: "swap",
  variable: "--font-pirata",
});

const notoSans = Noto_Sans({
  subsets: ["latin"],
  weight: ["200", "300"],
  display: "swap",
  variable: "--font-noto",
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
      <head>
        <meta
          name="viewport"
          content="width=device-width, initial-scale=1, maximum-scale=5, user-scalable=yes"
        />
      </head>
      <body
        className={`${quicksand.variable} ${josefinSans.variable} ${pirataOne.variable} ${notoSans.variable} antialiased`}
        suppressHydrationWarning
      >
        <DeviceProvider>
          <ModalProvider>
            <QuotaProvider>
              <AuthProvider>
                <ScreenLayout showLogo={true} showHeader={false}>
                  {children}
                </ScreenLayout>
              </AuthProvider>
            </QuotaProvider>
          </ModalProvider>
        </DeviceProvider>
        <ClientToast />
      </body>
    </html>
  );
}
