import type { Metadata } from "next";
import "./globals.css";
import { Providers } from "@/components/providers";
import { AppearanceSync } from "@/components/appearance-provider";

export const metadata: Metadata = {
  title: "Shop POS | Retail Store Setup & Sign-In",
  description:
    "Ultra-fast local retail Point of Sale (POS) system built for shops and superstores with offline PostgreSQL.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className="h-full antialiased"
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              try {
                var s = localStorage.getItem('shop_crm_theme');
                var t = (s === 'light' || s === 'dark') ? s : 'dark';
                document.documentElement.classList.remove('light', 'dark');
                document.documentElement.classList.add(t);
                document.documentElement.setAttribute('data-theme', t);
                document.documentElement.style.colorScheme = t;
                var a = localStorage.getItem('shop_crm_accent');
                if (a && /^#[0-9a-fA-F]{6}$/.test(a)) {
                  document.documentElement.style.setProperty('--primary', a);
                  document.documentElement.style.setProperty('--ring', a);
                }
                var fs = Number(localStorage.getItem('shop_crm_font_size'));
                if (fs >= 12 && fs <= 20) {
                  document.documentElement.style.fontSize = fs + 'px';
                }
              } catch (e) {}
            `,
          }}
        />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Almarai:wght@300;400;700;800&display=swap"
        />
      </head>
      <body
        suppressHydrationWarning
        className="min-h-full flex flex-col bg-background text-foreground selection:bg-primary selection:text-primary-foreground"
      >
        <Providers>
          <AppearanceSync />
          {children}
        </Providers>
      </body>
    </html>
  );
}
