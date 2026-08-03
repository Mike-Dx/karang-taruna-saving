import type { Metadata } from "next";
import { Bricolage_Grotesque, Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { I18nProvider } from "@/lib/i18n/context";
import { getLocale } from "@/lib/i18n/server";
import { RouteProgress } from "@/components/route-progress";

const display = Bricolage_Grotesque({
  subsets: ["latin"],
  variable: "--font-display",
});
const body = Inter({ subsets: ["latin"], variable: "--font-body" });
const money = JetBrains_Mono({ subsets: ["latin"], variable: "--font-money" });

export const metadata: Metadata = {
  title: "Buku Kas — Group Savings",
  description: "Record and track group savings deposits",
};

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const locale = await getLocale();

  return (
    <html lang={locale}>
      <body
        className={`${display.variable} ${body.variable} ${money.variable} antialiased`}
        // Browser extensions (e.g. ColorZilla adds cz-shortcut-listen) inject
        // attributes on <body> before hydration; suppress that one-level warning.
        suppressHydrationWarning
      >
        <RouteProgress />
        <I18nProvider locale={locale}>{children}</I18nProvider>
      </body>
    </html>
  );
}
