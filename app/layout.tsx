import type { Metadata, Viewport } from "next";
import { Chakra_Petch, Geist_Mono } from "next/font/google";
import { ExpandedText } from "./components/ui/ExpandedText";
import { HtmlLang } from "./components/ui/HtmlLang";
import "./globals.css";

const chakraPetch = Chakra_Petch({
  variable: "--font-chakra-petch",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "ORB",
  description: "Ton univers créatif en orbite — ORB",
  icons: {
    icon: "/orb-icon.jpg",
    shortcut: "/orb-icon.jpg",
    apple: "/orb-icon.jpg",
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "ORB",
  },
};

export const viewport: Viewport = {
  themeColor: "#020617",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="fr"
      className={`${chakraPetch.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        <link rel="preconnect" href="https://rpcnswtlatlrequxnmih.supabase.co" crossOrigin="anonymous" />
        <link rel="dns-prefetch" href="https://t2.gstatic.com" />
      </head>
      <body className={`${chakraPetch.className} min-h-full flex flex-col`}>
        <HtmlLang />
        <ExpandedText />
        {children}
      </body>
    </html>
  );
}
