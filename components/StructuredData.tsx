"use client"

export default function StructuredData() {
  const structuredData = {
    "@context": "https://schema.org",
    "@type": ["WebSite", "WebApplication"],
    "name": "AI Cartoon Generator",
    "alternateName": "Free Photo to Cartoon Converter",
    "url": "https://ai-cartoon-figure.club",
    "description": "Free online AI cartoon generator. Convert photos to cartoons instantly with 80+ styles including anime, Disney, manga. No signup required.",
    "applicationCategory": "MultimediaApplication",
    "operatingSystem": "Web",
    "offers": {
      "@type": "Offer",
      "price": "0",
      "priceCurrency": "USD"
    },
    "featureList": [
      "AI photo to cartoon conversion",
      "80+ cartoon styles",
      "Anime converter",
      "Disney style cartoons",
      "Manga filter",
      "High-quality output",
      "Fast processing",
      "No signup required"
    ],
    "screenshot": "https://ai-cartoon-figure.club/og-image.jpg",
    "mainEntity": {
      "@type": "SoftwareApplication",
      "name": "AI Cartoon Generator",
      "applicationCategory": "MultimediaApplication",
      "description": "Transform photos into cartoons with AI technology",
      "operatingSystem": "Web",
      "offers": {
        "@type": "Offer",
        "price": "0",
        "priceCurrency": "USD"
      },
      "aggregateRating": {
        "@type": "AggregateRating",
        "ratingValue": "4.8",
        "ratingCount": "1250",
        "bestRating": "5",
        "worstRating": "1"
      }
    },
    "FAQPage": {
      "@type": "FAQPage",
      "mainEntity": [
        {
          "@type": "Question",
          "name": "What is an AI cartoon generator and how does it work?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "An AI cartoon generator is an advanced artificial intelligence tool that transforms your photos into stunning cartoon artwork. Our free AI cartoon generator uses cutting-edge machine learning algorithms to analyze your image and apply 80+ different cartoon styles including anime, Disney, manga, and caricature styles. Simply upload your photo, choose your preferred cartoon style, and our AI cartoon maker will create high-quality cartoon art in seconds."
          }
        },
        {
          "@type": "Question",
          "name": "Is this AI cartoon generator really free to use?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "Yes! Our AI cartoon generator offers a completely free tier with no signup required. You can convert photos to cartoons online free with our basic AI cartoon converter. We also offer premium features for users who want access to exclusive cartoon styles, higher resolution outputs, and batch processing capabilities. Our free AI cartoon maker includes 30+ styles with no watermark on downloads."
          }
        },
        {
          "@type": "Question",
          "name": "What image formats does your AI cartoon generator support?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "Our AI cartoon generator supports all popular image formats including JPG, JPEG, PNG, and WEBP. For optimal results with our cartoon converter, we recommend using high-quality photos with good lighting. The maximum file size is 10MB, and images between 512x512 and 2048x2048 pixels work best with our AI cartoon maker. You can upload selfies, portraits, pet photos, or any image you want to transform into cartoon art."
          }
        },
        {
          "@type": "Question",
          "name": "How long does the AI cartoon conversion process take?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "Our AI cartoon generator is incredibly fast! Most photo to cartoon conversions complete within 10-30 seconds. The processing time depends on your image size and the complexity of the cartoon style you choose. Simple anime filters may take 5-10 seconds, while detailed Disney-style cartoons or 3D cartoon effects might take 20-30 seconds. Our AI cartoon converter is optimized for speed without compromising quality."
          }
        },
        {
          "@type": "Question",
          "name": "Can I use AI cartoon generator images for commercial purposes?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "Absolutely! When you use our AI cartoon generator to convert photos to cartoons, you retain full commercial rights to the generated artwork. You can use your AI-generated cartoons for business logos, marketing materials, social media content, merchandise, book illustrations, and any commercial project. Our AI cartoon maker creates original artwork based on your photo, giving you unique cartoon images you can monetize."
          }
        },
        {
          "@type": "Question",
          "name": "Is my privacy protected when using this AI cartoon generator?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "Your privacy is our top priority. Our AI cartoon generator processes your images securely and automatically deletes them from our servers after conversion. We don't store your photos, share them with third parties, or use them to train our AI models. Our cartoon converter uses encrypted connections, and we follow strict GDPR and CCPA compliance standards. You can use our AI cartoon maker with complete confidence that your personal photos remain private."
          }
        }
      ]
    }
  }

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
    />
  )
}