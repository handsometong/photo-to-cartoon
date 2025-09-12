import { getDictionary } from '@/lib/get-dictionary'
import { I18nProvider } from '@/lib/i18n-provider'
import Header from "../components/Header"
import Hero from "../components/Hero"
import ImageConverter from "../components/ImageConverter"
import Features from "../components/Features"
import HowItWorks from "../components/HowItWorks"
import Testimonials from "../components/Testimonials"
import FAQ from "../components/FAQ"
import Footer from "../components/Footer"

export default async function RootPage() {
  // Default to English for root path
  const dictionary = await getDictionary('en')

  return (
    <I18nProvider locale="en" dictionary={dictionary}>
      <div className="min-h-screen bg-background" lang="en">
        <Header />
        <Hero />
        <ImageConverter />
        <Features />
        <HowItWorks />
        <Testimonials />
        <FAQ />
        <Footer />
      </div>
    </I18nProvider>
  )
}
