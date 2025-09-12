"use client"

import { useI18n } from "../lib/i18n-provider"

export default function HowItWorks() {
  const { dictionary } = useI18n()

  const getSteps = () => {
    if (dictionary?.howItWorks?.steps) {
      return dictionary.howItWorks.steps
    }
    return defaultSteps
  }

  const defaultSteps = [
    {
      step: "1",
      title: "Upload Your Photo to AI Cartoon Generator",
      description: "Choose any photo from your device. Our AI Cartoon Generator supports JPG, PNG, and WEBP formats for optimal cartoon transformation."
    },
    {
      step: "2", 
      title: "Select AI Cartoon Style",
      description: "Browse through 80+ unique AI cartoon styles in our AI Cartoon Generator and pick your favorite transformation style."
    },
    {
      step: "3",
      title: "Download AI Cartoon Result",
      description: "Get your stunning AI cartoon image in high resolution within seconds. Our AI Cartoon Generator delivers professional-quality results instantly."
    }
  ]

  const steps = getSteps()

  return (
    <section id="how-it-works" className="py-16 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold text-gray-900 mb-4">
            {dictionary?.howItWorks?.title || "How Our AI Cartoon Generator Works"}
          </h2>
          <p className="text-xl text-gray-600">
            {dictionary?.howItWorks?.subtitle || "Transform your photos into stunning cartoons with our AI Cartoon Generator in 3 simple steps"}
          </p>
        </div>
        
        <div className="grid md:grid-cols-3 gap-12">
          {steps.map((step, index) => (
            <div key={index} className="text-center">
              <div className="w-20 h-20 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full flex items-center justify-center mx-auto mb-6">
                <span className="text-2xl font-bold text-white">{step.step}</span>
              </div>
              <h3 className="text-2xl font-semibold text-gray-900 mb-4">{step.title}</h3>
              <p className="text-gray-600">{step.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}