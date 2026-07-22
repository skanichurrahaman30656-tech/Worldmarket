import type {Metadata, Viewport} from 'next';
import './globals.css'; // Global styles

export const metadata: Metadata = {
  title: 'WorldMarket | Premium Global AI Marketplace',
  description: 'Shop millions of high-quality items from independent and verified sellers worldwide on WorldMarket.',
  manifest: '/manifest.json',
  alternates: {
    canonical: 'https://worldmarket.com',
  },
  openGraph: {
    title: 'WorldMarket | Premium Global AI Marketplace',
    description: 'Shop millions of high-quality items from independent and verified sellers worldwide.',
    url: 'https://worldmarket.com',
    siteName: 'WorldMarket',
    images: [
      {
        url: 'https://picsum.photos/seed/worldmarket/1200/630',
        width: 1200,
        height: 630,
        alt: 'WorldMarket',
      },
    ],
    locale: 'en_US',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'WorldMarket',
    description: 'Shop millions of high-quality items from verified sellers worldwide.',
    images: ['https://picsum.photos/seed/worldmarket/1200/630'],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
};

export const viewport: Viewport = {
  themeColor: '#2563eb',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({children}: {children: React.ReactNode}) {
  return (
    <html lang="en">
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
