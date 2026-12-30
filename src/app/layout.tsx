import { Inter, Space_Grotesk } from "next/font/google";
import { initializeSiteTheme } from "@/lib/site-theme-config";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  display: "swap",
  subsets: ["latin"],
});

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  display: "swap",
  subsets: ["latin"],
});

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${inter.variable} ${spaceGrotesk.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: initializeSiteTheme }} />
      </head>
      <body className="font-body-md bg-canvas text-primary selection:bg-primary selection:text-canvas flex min-h-full flex-col">
        {children}
      </body>
    </html>
  );
}
