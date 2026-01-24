import { TRPCReactProvider } from "@/trpc/client";
import type { Metadata } from "next";
import { Playfair_Display, PT_Sans } from "next/font/google";

import { AuthBootstrap } from "@/components/auth-bootstrap";
import { SEO_DEFAULTS } from "@/lib/constants";
import { Toaster } from "sonner";
import "./globals.css";

import { ThemeProvider } from "@/components/theme-provider";
import { NuqsAdapter } from "nuqs/adapters/next/app";

const playfairDisplay = Playfair_Display({
  variable: "--font-playfair-display",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const ptSans = PT_Sans({
  variable: "--font-pt-sans",
  subsets: ["latin"],
  weight: ["400", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
  ),
  title: SEO_DEFAULTS.title,
  description: SEO_DEFAULTS.description,
  keywords: SEO_DEFAULTS.keywords,

  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
    ],
    apple: [
      { url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
    other: [
      {
        rel: "icon",
        url: "/android-chrome-192x192.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        rel: "icon",
        url: "/android-chrome-512x512.png",
        sizes: "512x512",
        type: "image/png",
      },
    ],
  },

  manifest: "/site.webmanifest",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Hamsoya",
    startupImage: [
      {
        url: "/apple-touch-icon.png",
        media:
          "(device-width: 320px) and (device-height: 568px) and (-webkit-device-pixel-ratio: 2)",
      },
    ],
  },
  openGraph: {
    title: SEO_DEFAULTS.title,
    description: SEO_DEFAULTS.description,
    images: [SEO_DEFAULTS.ogImage],
    type: "website",
    locale: "en_US",
    siteName: "Hamsoya",
  },
  twitter: {
    card: "summary_large_image",
    title: SEO_DEFAULTS.title,
    description: SEO_DEFAULTS.description,
    images: [SEO_DEFAULTS.ogImage],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  verification: {
    google: "your-google-verification-code",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-arp="" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              try {
                // Sync theme
                const stored = localStorage.getItem('theme');
                const theme = stored ? JSON.parse(stored) : 'light';
                if (theme === 'dark') {
                  document.documentElement.classList.add('dark');
                }

                // Sync bookmark count
                const bookmarks = localStorage.getItem('bookmarks:v1');
                if (bookmarks) {
                  const bookmarkList = JSON.parse(bookmarks);
                  document.cookie = \`bm_count=\${bookmarkList.length}; path=/\`;
                }

                // Sync cart count
                const cart = localStorage.getItem('hamsoya-cart-v2');
                if (cart) {
                  const cartData = JSON.parse(cart);
                  const totalItems = cartData.state?.items?.reduce((total, item) => total + item.quantity, 0) || 0;
                  document.cookie = \`cart_count=\${totalItems}; path=/\`;
                }
              } catch (e) {}
            `,
          }}
        />
      </head>
      <body
        className={`${playfairDisplay.variable} ${ptSans.variable} antialiased`}
      >
        <ThemeProvider>
          <TRPCReactProvider>
            <NuqsAdapter>
              <Toaster />
              <AuthBootstrap />
              {children}
            </NuqsAdapter>
          </TRPCReactProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
