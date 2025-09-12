"use client"

import { useI18n } from "../lib/i18n-provider"
import Gallery from "./Gallery"

export default function Features() {
  const { dictionary } = useI18n()

  const getFeatureItems = () => {
    if (dictionary?.features?.items) {
      return dictionary.features.items.map((item: any, index: number) => ({
        ...item,
        icon: featureIcons[index]
      }))
    }
    // Fallback to English
    return defaultFeatures
  }

  const featureIcons = [
    (
      <svg key="icon-0" className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zM21 5a2 2 0 00-2-2h-4a2 2 0 00-2 2v12a4 4 0 004 4h4a2 2 0 002-2V5z"></path>
      </svg>
    ),
    (
      <svg key="icon-1" className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path>
      </svg>
    ),
    (
      <svg key="icon-2" className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
      </svg>
    ),
    (
      <svg key="icon-3" className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"></path>
      </svg>
    ),
    (
      <svg key="icon-4" className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14.828 14.828a4 4 0 01-5.656 0M9 10h1m4 0h1m-6 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
      </svg>
    ),
    (
      <svg key="icon-5" className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z"></path>
      </svg>
    )
  ]

  const defaultFeatures = [
    {
      title: "80+ Cartoon Styles",
      description: "From anime to Disney-style, choose from our extensive collection of cartoon styles.",
      icon: featureIcons[0]
    },
    {
      title: "Lightning Fast",
      description: "Get your cartoon results in just 10-30 seconds with our optimized AI processing.",
      icon: featureIcons[1]
    },
    {
      title: "High Quality Output",
      description: "Professional-grade results with crisp details and vibrant colors.",
      icon: featureIcons[2]
    },
    {
      title: "Privacy Protected",
      description: "Your photos are processed securely and deleted automatically after conversion.",
      icon: featureIcons[3]
    },
    {
      title: "Easy to Use",
      description: "Simple 3-step process: Upload, Choose Style, Download your cartoon.",
      icon: featureIcons[4]
    },
    {
      title: "Mobile Friendly",
      description: "Works perfectly on all devices - desktop, tablet, and mobile.",
      icon: featureIcons[5]
    }
  ]

  const features = getFeatureItems()

  return (
    <section id="features" className="py-16 bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold text-gray-900 mb-4">
            {dictionary?.features?.title || "Why Choose AI Cartoon Figure?"}
          </h2>
          <p className="text-xl text-gray-600">
            {dictionary?.features?.subtitle || "Professional cartoon conversion with cutting-edge AI technology"}
          </p>
        </div>
        
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature: any, index: number) => (
            <div key={index} className="bg-white p-8 rounded-2xl shadow-lg hover:shadow-xl transition-shadow">
              <div className="w-12 h-12 bg-blue-600/10 rounded-xl flex items-center justify-center mb-6 text-blue-600">
                {feature.icon}
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-4">{feature.title}</h3>
              <p className="text-gray-600">{feature.description}</p>
            </div>
          ))}
        </div>
        
        <Gallery />
      </div>
    </section>
  )
}