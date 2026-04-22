import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "https://prolog.gg"),
  title: {
    default: "ProloG — киберспортивная ассоциация · Томск",
    template: "%s · ProloG",
  },
  description:
    "Официальная киберспортивная ассоциация ProloG (Томск). Турниры, команды, рейтинги и развитие игроков CS2.",
  applicationName: "ProloG",
  openGraph: {
    type: "website",
    locale: "ru_RU",
    title: "ProloG — киберспортивная ассоциация",
    siteName: "ProloG",
  },
  twitter: { card: "summary_large_image" },
  icons: { icon: "/favicon.ico" },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#0A0A0C",
  colorScheme: "dark",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ru" className="dark">
      <body className="min-h-screen bg-bg font-sans antialiased">{children}</body>
    </html>
  );
}
