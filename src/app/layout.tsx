import type { Metadata, Viewport } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { ShoppingProvider } from '@/context/ShoppingContext';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'VoiceCart — Smart Shopping Assistant',
  description: 'A voice-powered shopping list manager with smart suggestions',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  themeColor: '#050507',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className={`${inter.className} bg-[#050507] text-white antialiased`}>
        <ShoppingProvider>{children}</ShoppingProvider>
      </body>
    </html>
  );
}
