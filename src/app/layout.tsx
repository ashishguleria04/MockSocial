import "./globals.css";
import type { Metadata, Viewport } from "next";
import { Gabarito, Instrument_Sans, Inter } from "next/font/google";
import { ThemeProvider } from "@/components/providers/theme-provider";
import { AuthProvider } from "@/components/providers/auth-provider";
import { UrlHydrator } from "@/components/shared/url-hydrator";
import { ToastProvider } from "@/components/shared/toast";
import { Analytics } from "@vercel/analytics/next";
import { Suspense } from "react";
import { SpeedInsights } from "@vercel/speed-insights/next";

const ui = Instrument_Sans({ subsets: ["latin"], variable: "--font-ui" });
const brand = Gabarito({ subsets: ["latin"], variable: "--font-brand" });
const screen = Inter({ subsets: ["latin"], variable: "--font-screen", preload: false });

export const metadata: Metadata = {
  metadataBase: new URL("https://mocksocial.com"),
  title: "MockSocial",
  description: "Make realistic chat and social post mockups for 14 apps, then export them as PNG or GIF. Free, no account needed.",
};

export const viewport: Viewport = {
  viewportFit: "cover",
  // Lets the editor shrink above the on-screen keyboard instead of hiding behind it
  interactiveWidget: "resizes-content",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f1f0f5" },
    { media: "(prefers-color-scheme: dark)", color: "#13111a" },
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning data-scroll-behavior="smooth" className={`${ui.variable} ${brand.variable} ${screen.variable}`}>
      <body className="antialiased">
        <AuthProvider>
          <ThemeProvider
            attribute="class"
            defaultTheme="system"
            enableSystem
            disableTransitionOnChange
          >
            <ToastProvider>
              <Suspense fallback={null}>
                <UrlHydrator />
              </Suspense>
              {children}
              <SpeedInsights />
              <Analytics />
            </ToastProvider>
          </ThemeProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
