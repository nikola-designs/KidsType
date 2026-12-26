import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "@fontsource-variable/familjen-grotesk";
import "@fontsource-variable/grandstander";
import "@fontsource-variable/nunito";
import "@fontsource/alfa-slab-one";
import "./globals.css";

export const metadata: Metadata = {
  title: "Kids Type",
  description: "It turns your computer into a typing toy for toddlers, away from your files."
};

export const viewport: Viewport = { themeColor: "#d9e6d1", width: "device-width", initialScale: 1, viewportFit: "cover" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
