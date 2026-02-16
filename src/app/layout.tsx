import type { Metadata } from "next";
import "./globals.css";
import { Providers } from "@/app/providers";

export const metadata: Metadata = {
  title: "Paillier Encryption Demo",
  description: "Homomorphic voting system demo using Paillier encryption",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className="antialiased min-h-screen bg-zinc-950 text-muted-foreground"
      >
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
