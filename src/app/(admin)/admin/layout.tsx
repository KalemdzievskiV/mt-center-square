import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "../../globals.css";

const sans = Inter({
  subsets: ["latin", "cyrillic"],
  variable: "--font-sans-custom",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Admin · MT Center Square",
  robots: { index: false, follow: false },
};

export default function AdminRootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={sans.variable}>
      <body className="min-h-dvh bg-paper-dim font-sans text-ink-900 antialiased">
        {children}
      </body>
    </html>
  );
}
