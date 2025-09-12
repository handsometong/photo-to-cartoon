import type { Metadata } from 'next'
import { GeistSans } from 'geist/font/sans'
import { GeistMono } from 'geist/font/mono'
import { i18n } from '@/i18n.config'
import StructuredData from '@/components/StructuredData'
import GoogleAnalytics from '@/components/GoogleAnalytics'
import './globals.css'

export async function generateStaticParams() {
  return i18n.locales.map((locale) => ({ locale }))
}

export const metadata: Metadata = {
  title: 'AI Cartoon Generator - Transform Photos into Cartoon Art Online Free',
  description: 'Free AI Cartoon Generator online. Convert photos to cartoons with 80+ styles including anime, Disney, manga. High-quality AI cartoon maker - no signup required.',
  keywords: 'AI cartoon generator, photo to cartoon AI, cartoon converter online, AI cartoon maker, anime converter, manga filter, Disney style cartoon, free cartoon generator, photo to anime, AI art generator, cartoon creator online, image to cartoon',
  openGraph: {
    title: 'AI Cartoon Generator - Free Photo to Cartoon Converter Online',
    description: 'Transform your photos into stunning cartoon artwork with our free AI cartoon generator. 80+ styles including anime, Disney, manga. No signup required.',
    type: 'website',
    url: 'https://ai-cartoon-figure.club',
    siteName: 'AI Cartoon Generator',
    images: [
      {
        url: 'https://ai-cartoon-figure.club/og-image.jpg',
        width: 1200,
        height: 630,
        alt: 'AI Cartoon Generator - Before and After Photo to Cartoon Conversion'
      }
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'AI Cartoon Generator - Free Photo to Cartoon Converter',
    description: 'Convert photos to cartoons with 80+ AI styles. Free online cartoon maker - anime, Disney, manga styles available.',
    images: ['https://ai-cartoon-figure.club/twitter-image.jpg'],
    creator: '@ai_cartoon_gen',
  },
  alternates: {
    canonical: 'https://ai-cartoon-figure.club',
    languages: {
      'en-US': 'https://ai-cartoon-figure.club',
      'zh-CN': 'https://ai-cartoon-figure.club/zh',
    },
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
  verification: {
    google: 'your-google-verification-code',
    yandex: 'your-yandex-verification-code',
  },
  other: {
    'google-adsense-account': 'ca-pub-5615106934708024',
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <head>
        {/* Google Analytics and AdSense */}
        <GoogleAnalytics />
        
        <style>{`
html {
  font-family: ${GeistSans.style.fontFamily};
  --font-sans: ${GeistSans.variable};
  --font-mono: ${GeistMono.variable};
}
        `}</style>
        <StructuredData />
      </head>
      <body>
        {children}
      </body>
    </html>
  )
}
