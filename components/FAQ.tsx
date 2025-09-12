"use client"

import { useState } from "react"
import { useI18n } from "../lib/i18n-provider"

export default function FAQ() {
  const [openIndex, setOpenIndex] = useState<number | null>(null)
  const { dictionary } = useI18n()

  const getFAQs = () => {
    if (dictionary?.faq?.items) {
      return dictionary.faq.items
    }
    return defaultFAQs
  }

  const defaultFAQs = [
    {
      question: "What image formats are supported?",
      answer: "We support JPG, PNG, and WEBP formats. For best results, use high-quality images with good lighting."
    },
    {
      question: "How long does the conversion take?",
      answer: "Most conversions complete within 10-30 seconds, depending on image size and selected style."
    },
    {
      question: "Is my data safe and private?",
      answer: "Yes, absolutely. Your uploaded images are processed securely and automatically deleted from our servers after conversion."
    },
    {
      question: "Can I use the cartoons commercially?",
      answer: "Yes, you have full rights to use the generated cartoon images for personal and commercial purposes."
    },
    {
      question: "What's the maximum image size?",
      answer: "You can upload images up to 10MB in size. We recommend images between 512x512 and 2048x2048 pixels for optimal results."
    },
    {
      question: "Do you offer refunds?",
      answer: "We offer a 30-day money-back guarantee if you're not satisfied with our service."
    }
  ]

  const faqs = getFAQs()

  const toggleFAQ = (index: number) => {
    setOpenIndex(openIndex === index ? null : index)
  }

  return (
    <section id="faq" className="py-16 bg-white">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold text-gray-900 mb-4">
            {dictionary?.faq?.title || "AI Cartoon Generator FAQ - Everything You Need to Know"}
          </h2>
          <p className="text-xl text-gray-600">
            {dictionary?.faq?.subtitle || "Get answers about our free AI cartoon generator and photo to cartoon converter"}
          </p>
        </div>
        
        <div className="space-y-6">
          {faqs.map((faq: any, index: number) => (
            <div key={index} className="border border-gray-200 rounded-2xl p-6">
              <button 
                className="flex justify-between items-center w-full text-left"
                onClick={() => toggleFAQ(index)}
              >
                <h3 className="text-lg font-semibold text-gray-900">{faq.question}</h3>
                <svg 
                  className={`w-6 h-6 text-gray-400 transform transition-transform ${openIndex === index ? 'rotate-180' : ''}`}
                  fill="none" 
                  stroke="currentColor" 
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path>
                </svg>
              </button>
              {openIndex === index && (
                <div className="mt-4">
                  <p className="text-gray-600">{faq.answer}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}