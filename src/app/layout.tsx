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
        <body>
          {children}
          <ThemedToaster />
        </body>
      </html>
    </ClerkProvider>
  );
}
