import type { Metadata } from "next";
import { Big_Shoulders, DM_Sans } from "next/font/google";

import { AppShell } from "@/components/layout";
import { AppProviders } from "@/state/app-providers";
import "./globals.css";

const display = Big_Shoulders({
  subsets: ["latin"],
  weight: ["700", "800", "900"],
  variable: "--font-kapaz-display",
  display: "swap",
});

const body = DM_Sans({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  variable: "--font-kapaz-body",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Kapaz",
    template: "%s | Kapaz",
  },
  description: "Small-batch t-shirts from a warm, founder-led cotton label.",
  icons: {
    icon: "/kapaz-icon-k.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable} h-full antialiased`}>
      <body>
        <AppProviders>
          <AppShell>{children}</AppShell>
        </AppProviders>
      </body>
    </html>
  );
}
