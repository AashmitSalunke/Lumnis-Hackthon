import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Play Store Code Review AI",
  description: "AI-powered tool to fetch negative reviews and suggest code fixes",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
