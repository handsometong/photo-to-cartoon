"use client"

import { useI18n } from "../lib/i18n-provider"

export default function Footer() {
  const { dictionary } = useI18n()

  return (
    <footer className="bg-gray-900 text-white py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
  <div className="grid md:grid-cols-5 gap-8">
          <div className="md:col-span-2">
            <div className="flex items-center space-x-2 mb-6">
              <div className="w-8 h-8 rounded-lg flex items-center justify-center overflow-hidden">
                <img 
                  src="/logo.png" 
                  alt="Logo" 
                  className="w-full h-full object-cover"
                />
              </div>
              <span className="text-xl font-semibold">
                {dictionary?.nav?.brand || "CartoonAI"}
              </span>
            </div>
            <p className="text-gray-400 mb-6 max-w-md">
              {dictionary?.footer?.description || "Transform your photos into stunning cartoon art with AI technology."}
            </p>
            <p className="text-gray-400">support@ai-cartoon-figure.club</p>
          </div>
          
          <div>
            <h3 className="text-lg font-semibold mb-6">
              {dictionary?.footer?.quickLinks || "Quick Links"}
            </h3>
            <ul className="space-y-4">
              <li>
                <a 
                  href="#converter" 
                  onClick={(e) => {
                    e.preventDefault()
                    document.getElementById('converter')?.scrollIntoView({ behavior: 'smooth' })
                  }}
                  className="text-gray-400 hover:text-white transition-colors"
                >
                  {dictionary?.nav?.converter || "AI Converter"}
                </a>
              </li>
              <li>
                <a 
                  href="#features" 
                  onClick={(e) => {
                    e.preventDefault()
                    document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' })
                  }}
                  className="text-gray-400 hover:text-white transition-colors"
                >
                  {dictionary?.nav?.features || "Features"}
                </a>
              </li>
              <li>
                <a 
                  href="#styles" 
                  onClick={(e) => {
                    e.preventDefault()
                    document.getElementById('styles')?.scrollIntoView({ behavior: 'smooth' })
                  }}
                  className="text-gray-400 hover:text-white transition-colors"
                >
                  {dictionary?.nav?.gallery || "Cartoon Gallery"}
                </a>
              </li>
              <li>
                <a 
                  href="#faq" 
                  onClick={(e) => {
                    e.preventDefault()
                    document.getElementById('faq')?.scrollIntoView({ behavior: 'smooth' })
                  }}
                  className="text-gray-400 hover:text-white transition-colors"
                >
                  {dictionary?.nav?.faq || "FAQ"}
                </a>
              </li>
            </ul>
          </div>
          
          <div>
            <h3 className="text-lg font-semibold mb-6">
              {dictionary?.footer?.support || "Support"}
            </h3>
            <ul className="space-y-4">
              <li><a href="#contact" className="text-gray-400 hover:text-white transition-colors">Contact</a></li>
              <li><a href="#help" className="text-gray-400 hover:text-white transition-colors">Help Center</a></li>
              <li><a href="#privacy" className="text-gray-400 hover:text-white transition-colors">Privacy Policy</a></li>
              <li><a href="#terms" className="text-gray-400 hover:text-white transition-colors">Terms of Service</a></li>
            </ul>
          </div>

          <div>
            <h3 className="text-lg font-semibold mb-6">
              {dictionary?.footer?.external?.title || "External Links"}
            </h3>
            <ul className="space-y-4">
              <li>
                <a
                  href="https://lowsadventure3.cc"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-gray-400 hover:text-white transition-colors"
                >
                  {dictionary?.footer?.external?.lowsadventure3 || "LowSadventure"}
                </a>
              </li>
              <li>
                <a
                  href="https://harrypotterhousequiz.org/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-gray-400 hover:text-white transition-colors"
                >
                  {dictionary?.footer?.external?.harrypotterhousequiz || "Harry Potter House Quiz"}
                </a>
              </li>
              <li>
                <a
                  href="https://actionfigureai.co/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-gray-400 hover:text-white transition-colors"
                >
                  {dictionary?.footer?.external?.actionfigureai || "ActionFigureAI"}
                </a>
              </li>
              <li>
                <a
                  href="https://futuremeai.app/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-gray-400 hover:text-white transition-colors"
                >
                  {dictionary?.footer?.external?.futuremeai || "FutureMeAI"}
                </a>
              </li>
              <li>
                <a
                  href="https://lovetypetest.net"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-gray-400 hover:text-white transition-colors"
                >
                  {dictionary?.footer?.external?.lovetypetest || "Love Type Test"}
                </a>
              </li>
              <li>
                <a
                  href="https://kirkifyai.net/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-gray-400 hover:text-white transition-colors"
                >
                  {dictionary?.footer?.external?.kirkifyai || "KirkifyAI"}
                </a>
              </li>
              <li>
                <a
                  href="https://littleponytest.net/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-gray-400 hover:text-white transition-colors"
                >
                  {dictionary?.footer?.external?.littleponytest || "Little Pony Test"}
                </a>
              </li>
              <li>
                <a
                  href="https://bojackhorsemanquiz.net/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-gray-400 hover:text-white transition-colors"
                >
                  {dictionary?.footer?.external?.bojackhorsemanquiz || "Bojack Horseman Quiz"}
                </a>
              </li>
            </ul>
          </div>
        </div>
        
        <div className="border-t border-gray-800 mt-12 pt-8 text-center">
          <p className="text-gray-400">
            {dictionary?.footer?.copyright || "© 2024 CartoonAI. All rights reserved."}
          </p>
        </div>
      </div>
    </footer>
  )
}