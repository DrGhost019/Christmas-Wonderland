import type { Metadata } from "next";
import en from "@/locales/en.json";
import "./globals.css";

export const metadata: Metadata = {
  title: en.meta.title,
  description: en.meta.description,
  openGraph: {
    title: en.meta.title,
    description: en.meta.description,
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" dir="ltr">
      <body className="antialiased selection:bg-amber-300/30 selection:text-amber-100">
        {children}
      </body>
    </html>
  );
}
