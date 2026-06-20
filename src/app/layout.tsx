import type { Metadata, Viewport } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import './globals.css';
import { ThemeProvider } from '@/providers/ThemeProvider';
import ServiceWorkerRegister from '@/components/ServiceWorkerRegister';
import ChatWidget from '@/components/chat/ChatWidget';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: 'にほんご — 日语学习',
  description: '面向中文母语者的零基础日语学习应用',
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'にほんご',
  },
  other: {
    'mobile-web-app-capable': 'yes',
  },
};

export const viewport: Viewport = {
  themeColor: '#0a0a0a',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="zh-CN"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased dark`}
      suppressHydrationWarning
    >
      <head>
        <link rel="icon" href="/favicon.ico" sizes="48x48" />
        <link rel="apple-touch-icon" href="/icons/icon-180.png" />
        {/* Preconnect to Jisho API for faster dictionary lookups */}
        <link rel="preconnect" href="https://jisho.org" />
      </head>
      <body className="min-h-full flex flex-col bg-zinc-950 text-zinc-100">
        <ThemeProvider>{children}</ThemeProvider>
        <ChatWidget />
        <ServiceWorkerRegister />
      </body>
    </html>
  );
}
