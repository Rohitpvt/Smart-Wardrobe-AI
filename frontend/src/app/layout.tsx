import type { Metadata } from "next";
import { Archivo } from "next/font/google";
import { Providers } from "./providers";
import { ClerkProvider } from "@clerk/nextjs";
import "./globals.css";
import { Toaster } from "sonner";

const archivo = Archivo({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-archivo",
});

export const metadata: Metadata = {
  title: "WARDROBE AI · Considered Monochrome Wardrobe Intelligence",
  description:
    "AI-powered wardrobe management, editorial outfit curation, and style memory.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <ClerkProvider>
      <html lang="en">
        <body className={`${archivo.variable} font-sans antialiased bg-[#EFEDE8] text-[#101010]`}>
          <Providers>
            {children}
            <Toaster
              theme="light"
              position="bottom-right"
              toastOptions={{
                style: {
                  background: "#101010",
                  color: "#EFEDE8",
                  border: "1px solid rgba(239, 237, 232, 0.2)",
                  borderRadius: "0px",
                  fontFamily: "var(--font-archivo), sans-serif",
                  fontSize: "12px",
                  letterSpacing: "0.04em",
                },
              }}
            />
          </Providers>
        </body>
      </html>
    </ClerkProvider>
  );
}
