import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Simbatech ServiceOps",
  description:
    "Field Service and Maintenance Management Platform",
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