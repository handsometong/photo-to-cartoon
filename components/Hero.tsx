"use client"

import { useI18n } from "../lib/i18n-provider"

export default function Hero() {
  const { dictionary } = useI18n()

  return (
    <section id="home" className="pt-20 pb-12 bg-gradient-to-b from-background to-muted/30">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center space-y-8">
          <div className="space-y-4">
            
            <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold leading-tight">
              <span className="text-foreground">{dictionary?.hero?.title || "AI Cartoon Generator"}</span><br />
              <span className="bg-gradient-to-r from-primary via-chart-2 to-chart-3 bg-clip-text text-transparent">
                {dictionary?.hero?.subtitle || "Free Photo to Cartoon Converter"}
              </span>
            </h1>
            
            <p className="text-lg md:text-xl text-muted-foreground max-w-3xl mx-auto leading-relaxed">
              {dictionary?.hero?.description || "Professional AI-powered cartoon conversion with 17+ artistic styles. Create beautiful, high-quality cartoon artwork from any photo in seconds."}
            </p>
          </div>
          
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <button 
              onClick={() => document.getElementById('converter')?.scrollIntoView({ behavior: 'smooth' })}
              className="bg-primary text-primary-foreground px-8 py-4 rounded-2xl text-lg font-semibold hover:bg-primary/90 transition-all duration-300 shadow-2xl hover:shadow-primary/25 transform hover:scale-105 flex items-center space-x-2"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"></path>
              </svg>
              <span>{dictionary?.nav?.startConverting || "Start Converting"}</span>
            </button>
            
            <button 
              onClick={() => document.getElementById('styles')?.scrollIntoView({ behavior: 'smooth' })}
              className="border-2 border-border bg-background text-foreground px-8 py-4 rounded-2xl text-lg font-semibold hover:bg-accent transition-all duration-300 flex items-center space-x-2"
            >
              <span>{dictionary?.hero?.tryDemo || "View Styles"}</span>
            </button>
          </div>

          <div className="pt-8">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-2xl mx-auto">
              <div className="text-center">
                <div className="text-2xl font-bold text-primary">17+</div>
                <div className="text-sm text-muted-foreground">Art Styles</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-primary">2s</div>
                <div className="text-sm text-muted-foreground">Processing</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-primary">4K</div>
                <div className="text-sm text-muted-foreground">Output Quality</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-primary">10MB</div>
                <div className="text-sm text-muted-foreground">Max Size</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}