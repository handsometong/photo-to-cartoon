'use client'

import Header from "../../components/Header"
import Hero from "../../components/Hero"
import ImageConverter from "../../components/ImageConverter"
import Features from "../../components/Features"
import HowItWorks from "../../components/HowItWorks"
import Testimonials from "../../components/Testimonials"
import FAQ from "../../components/FAQ"
import Footer from "../../components/Footer"

export default function Page() {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <Hero />
      <ImageConverter />
      <Features />
      <HowItWorks />
      <Testimonials />
      <FAQ />
      <Footer />
    </div>
  )
}
