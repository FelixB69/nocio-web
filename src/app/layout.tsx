import type { Metadata, Viewport } from 'next';
import { Gabarito, Playwrite_FR_Moderne } from 'next/font/google';
import type { ReactNode } from 'react';
import { Providers } from './providers';
import './globals.css';

const gabarito = Gabarito({ variable: '--font-gabarito', subsets: ['latin'] });
const playwrite = Playwrite_FR_Moderne({ variable: '--font-playwrite' });

export const metadata: Metadata = {
  title: 'Nocio',
  description: 'Le tableau de bord pour organiser son mariage à deux.',
};

export const viewport: Viewport = { themeColor: '#ffffff', colorScheme: 'light' };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="fr" className={`${gabarito.variable} ${playwrite.variable} antialiased`}>
      <body suppressHydrationWarning>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
