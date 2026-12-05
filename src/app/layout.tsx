import type { Metadata } from "next";
import "@/globals.css";
import { ClerkProvider } from "@clerk/nextjs";
import ThemedToaster from "@/components/layout/ThemedToaster";

export const metadata: Metadata = {
  title: "Emailcopilot.io",
  description: "AI-powered email outreach automation",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ClerkProvider signInUrl="/sign-in" signUpUrl="/sign-up" signInForceRedirectUrl="/dashboard">
      <html lang="en" suppressHydrationWarning>
        <head>
          <link rel="preload" href="/fonts/dm-sans-latin-wght.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
          <link rel="preload" href="/fonts/dm-serif-display-latin-400.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        </head>
        <body>
          {children}
          <ThemedToaster />
        </body>
      </html>
    </ClerkProvider>
  );
}
