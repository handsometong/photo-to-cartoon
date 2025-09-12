"use client"

import { useI18n } from "../lib/i18n-provider"

export default function Testimonials() {
  const { dictionary } = useI18n()

  const testimonials = dictionary?.testimonials?.items || [
    {
      name: "Sarah Johnson",
      role: "Digital Artist", 
      content: "Amazing quality! The AI perfectly captured the essence of my photo while giving it a beautiful cartoon style. Highly recommended!",
      rating: 5
    },
    {
      name: "Mike Chen",
      role: "Social Media Manager",
      content: "Perfect for creating unique profile pictures and social media content. The variety of styles is incredible.",
      rating: 5
    },
    {
      name: "Emma Davis", 
      role: "Content Creator",
      content: "Super fast and easy to use. I've been using this for all my cartoon avatar needs. The results are consistently great!",
      rating: 5
    }
  ]

  return (
    <section id="testimonials" className="py-16 bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold text-gray-900 mb-4">
            {dictionary?.testimonials?.title || "What Our Users Say"}
          </h2>
          <p className="text-xl text-gray-600">
            {dictionary?.testimonials?.subtitle || "Join thousands of satisfied users worldwide"}
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {testimonials.map((testimonial: any, index: number) => (
            <div key={index} className="bg-white rounded-2xl p-8 shadow-lg hover:shadow-xl transition-shadow">
              <div className="flex items-center mb-4">
                {[...Array(testimonial.rating)].map((_, i) => (
                  <svg key={i} className="w-5 h-5 text-yellow-400" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"></path>
                  </svg>
                ))}
              </div>
              <p className="text-gray-600 mb-6 leading-relaxed">&ldquo;{testimonial.content}&rdquo;</p>
              <div className="flex items-center">
                <div className="w-12 h-12 bg-gradient-to-br from-primary to-chart-2 rounded-full flex items-center justify-center text-white font-semibold">
                  {testimonial.name.charAt(0)}
                </div>
                <div className="ml-4">
                  <h4 className="font-semibold text-gray-900">{testimonial.name}</h4>
                  <p className="text-gray-500 text-sm">{testimonial.role}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}