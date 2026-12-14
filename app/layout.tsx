import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "obnoxia.lol",
  description: "Raw script endpoints",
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