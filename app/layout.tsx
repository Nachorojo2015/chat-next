import type { Metadata } from "next";
import "./globals.css";
import { Providers } from "@/components/providers/Providers";
import { ThemedToaster } from "@/components/ui/ThemedToaster";
import { themeInitScript } from "@/utils/theme";

const description =
  "Únete a Chat Next para conocer miles de grupos creados por la comunidad. Busca contenido de tu interés y disfruta.";

export const metadata: Metadata = {
  metadataBase: new URL("https://chat-next-two.vercel.app"),

  title: "Chat Next",
  description,

  alternates: {
    canonical: "https://chat-next-two.vercel.app",
  },

  openGraph: {
    title: "Chat Next",
    description,
    url: "https://chat-next-two.vercel.app",
    siteName: "Chat Next",
    images: [
      {
        url: "/logo-app.png",
        width: 1200,
        height: 630,
        alt: "Logo de Chat Next",
      },
    ],
    locale: "es_AR",
    type: "website",
  },

  twitter: {
    card: "summary_large_image",
    title: "Chat Next",
    description,
    images: ["/logo-app.png"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    // suppressHydrationWarning: el script de abajo cambia data-theme antes de hidratar
    <html lang="es" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className={`antialiased`}>
        <ThemedToaster />
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
