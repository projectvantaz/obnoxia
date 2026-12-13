import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "RawEdits",
  description: "A tiny paste site for raw text and Lua scripts.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}