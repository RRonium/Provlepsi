import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Inter_Tight, Roboto_Mono } from "next/font/google";
import "./globals.css";

const robotoMono = Roboto_Mono({ variable: "--font-roboto-mono", subsets: ["latin"] });
// Tight neo-grotesk like the reference's wordmark; Roboto Mono matches its HUD labels.
const interTight = Inter_Tight({ variable: "--font-inter-tight", subsets: ["latin", "greek"], weight: ["300", "400", "500", "600", "700", "800"] });

export const metadata: Metadata = {
  title: "Prόvlepsi AI · Time-series AutoML studio",
  description:
    "Privacy-first time-series AutoML in your browser: upload a CSV, explore it, clean it, and train ARIMA, scikit-learn and deep-learning forecasters without your data leaving the device.",
};

// Applies the saved theme before first paint so there is no flash.
const themeScript = `try{var s=JSON.parse(localStorage.getItem("provlepsi-settings")||"{}");document.documentElement.dataset.theme=(s.state&&s.state.theme)||"dark"}catch(e){document.documentElement.dataset.theme="dark"}`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" data-theme="dark" suppressHydrationWarning className={`${interTight.variable} ${robotoMono.variable} antialiased`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-screen font-sans">{children}</body>
    </html>
  );
}
