import { Outfit } from 'next/font/google';
import './globals.css';
import '../styles/leaflet.css';

import { SidebarProvider } from '@/context/SidebarContext';
import { ThemeProvider } from '@/context/ThemeContext';

const outfit = Outfit({
  subsets: ["latin"],
});

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr">
      <head>
        <title>TerraShield AI - Surveillance Environnementale</title>
        <meta name="description" content="Plateforme d'intelligence artificielle pour la surveillance environnementale et la gestion des risques" />
        <link rel="icon" href="/favicon.ico" />
      </head>
      <body className={`${outfit.className} dark:bg-gray-900`}>
        <ThemeProvider>
          <SidebarProvider>{children}</SidebarProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
