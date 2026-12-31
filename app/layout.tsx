import type { Metadata, Viewport } from "next";
import "@fontsource-variable/jetbrains-mono";
import "@fontsource/be-vietnam-pro/400.css";
import "@fontsource/be-vietnam-pro/500.css";
import "@fontsource/be-vietnam-pro/600.css";
import "./globals.css";
import { AppShell } from "@/components/layout/app-shell";
import { BOOT_SCRIPT } from "@/lib/boot-script";
import { TrackerProvider } from "@/lib/data/tracker-provider";

export const metadata: Metadata = {
  title: "Redflag",
  description: "Theo dõi lộ trình học An ninh mạng, lab và CTF",
};

export const viewport: Viewport = { themeColor: "#0a0a0b" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: BOOT_SCRIPT }} />
      </head>
      <body>
        <TrackerProvider>
          <AppShell>{children}</AppShell>
        </TrackerProvider>
      </body>
    </html>
  );
}
