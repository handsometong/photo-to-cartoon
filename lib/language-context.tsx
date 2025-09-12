"use client"

import { createContext, useContext, useEffect, useState } from 'react'

interface LanguageContextType {
  language: 'en' | 'zh'
  translations: any
  changeLanguage: (lang: 'en' | 'zh') => void
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined)

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguage] = useState<'en' | 'zh'>('en')
  const [translations, setTranslations] = useState({})

  useEffect(() => {
    // 从localStorage加载保存的语言设置，默认为英文
    const savedLanguage = (typeof window !== 'undefined' ? localStorage.getItem('language') : null) as 'en' | 'zh' || 'en'
    setLanguage(savedLanguage)
    loadTranslations(savedLanguage)
  }, [])

  const loadTranslations = async (lang: 'en' | 'zh') => {
    try {
      const data = await import(`../locales/${lang}.json`)
      setTranslations(data.default || data)
    } catch (error) {
      console.error(`Error loading translations for ${lang}:`, error)
    }
  }

  const changeLanguage = (lang: 'en' | 'zh') => {
    if (lang === language) return
    
    setLanguage(lang)
    if (typeof window !== 'undefined') {
      localStorage.setItem('language', lang)
    }
    loadTranslations(lang)
  }

  return (
    <LanguageContext.Provider value={{ language, translations, changeLanguage }}>
      {children}
    </LanguageContext.Provider>
  )
}

export function useLanguage() {
  const context = useContext(LanguageContext)
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider')
  }
  return context
}