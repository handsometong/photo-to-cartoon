"use client"

import { useState, useEffect } from "react"
import { useI18n } from "../lib/i18n-provider"

export default function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const { locale, dictionary } = useI18n()

  // 关闭移动端菜单当点击外部时
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Element
      if (isMenuOpen && !target.closest('nav')) {
        setIsMenuOpen(false)
      }
    }

    if (isMenuOpen) {
      document.addEventListener('click', handleClickOutside)
    }

    return () => {
      document.removeEventListener('click', handleClickOutside)
    }
  }, [isMenuOpen])

  // 防止移动端菜单打开时页面滚动
  useEffect(() => {
    if (isMenuOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = 'unset'
    }

    return () => {
      document.body.style.overflow = 'unset'
    }
  }, [isMenuOpen])

  const handleLanguageChange = (newLocale: string) => {
    const currentPath = window.location.pathname
    
    if (newLocale === 'en') {
      // For English, go to root path
      const pathWithoutLocale = currentPath.replace(/^\/zh/, '') || '/'
      window.location.href = pathWithoutLocale
    } else if (newLocale === 'zh') {
      // For Chinese, add /zh prefix
      const pathWithoutLocale = currentPath.replace(/^\/zh/, '') || '/'
      window.location.href = `/zh${pathWithoutLocale}`
    }
  }

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, targetId: string) => {
    e.preventDefault()
    setIsMenuOpen(false)
    setTimeout(() => {
      document.getElementById(targetId)?.scrollIntoView({ behavior: 'smooth' })
    }, 150)
  }

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-background/95 backdrop-blur-xl border-b border-border/40">
      <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16 sm:h-18">
          <div className="flex items-center space-x-2 sm:space-x-3">
            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center shadow-lg overflow-hidden">
              <img 
                src="/logo.png" 
                alt="Logo" 
                className="w-full h-full object-cover"
              />
            </div>
            <div>
              <span className="text-lg sm:text-xl font-bold text-foreground">
                {dictionary?.nav?.brand || "CartoonAI"}
              </span>
            </div>
          </div>
          
          <div className="hidden md:flex items-center space-x-8">
            <a 
              href="#converter" 
              onClick={(e) => handleNavClick(e, 'converter')}
              className="text-foreground/80 hover:text-primary transition-colors font-medium"
            >
              {dictionary?.nav?.converter || "AI Converter"}
            </a>
            <a 
              href="#features" 
              onClick={(e) => handleNavClick(e, 'features')}
              className="text-foreground/80 hover:text-primary transition-colors font-medium"
            >
              {dictionary?.nav?.features || "Features"}
            </a>
            <a 
              href="#styles" 
              onClick={(e) => handleNavClick(e, 'styles')}
              className="text-foreground/80 hover:text-primary transition-colors font-medium"
            >
              {dictionary?.nav?.gallery || "Cartoon Gallery"}
            </a>
            <a 
              href="#faq" 
              onClick={(e) => handleNavClick(e, 'faq')}
              className="text-foreground/80 hover:text-primary transition-colors font-medium"
            >
              {dictionary?.nav?.faq || "FAQ"}
            </a>
          </div>
          
          <div className="flex items-center space-x-2 sm:space-x-4">
            {/* 移动端显示语言选择器 */}
            <div className="language-selector md:block">
              <select 
                className="bg-transparent border border-border rounded-lg px-2 py-1.5 sm:px-3 sm:py-2 text-xs sm:text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20"
                value={locale}
                onChange={(e) => handleLanguageChange(e.target.value)}
              >
                <option value="en">EN</option>
                <option value="zh">中文</option>
              </select>
            </div>
            
            {/* 桌面端显示开始按钮 */}
            <button 
              onClick={() => document.getElementById('converter')?.scrollIntoView({ behavior: 'smooth' })}
              className="hidden sm:block bg-primary text-primary-foreground px-4 py-2 sm:px-6 sm:py-2.5 rounded-xl hover:bg-primary/90 transition-all duration-200 font-medium shadow-lg hover:shadow-xl transform hover:scale-105 text-sm"
            >
              {dictionary?.nav?.startConverting || "Get Started"}
            </button>
            
            {/* 汉堡菜单按钮 */}
            <button 
              className="md:hidden text-foreground p-2 hover:bg-foreground/5 rounded-lg transition-colors"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              aria-label="Toggle menu"
            >
              <div className="w-6 h-6 flex flex-col justify-center items-center">
                <span 
                  className={`bg-current block transition-all duration-300 ease-out h-0.5 w-6 rounded-sm ${
                    isMenuOpen ? 'rotate-45 translate-y-1' : '-translate-y-0.5'
                  }`}
                />
                <span 
                  className={`bg-current block transition-all duration-300 ease-out h-0.5 w-6 rounded-sm my-0.5 ${
                    isMenuOpen ? 'opacity-0' : 'opacity-100'
                  }`}
                />
                <span 
                  className={`bg-current block transition-all duration-300 ease-out h-0.5 w-6 rounded-sm ${
                    isMenuOpen ? '-rotate-45 -translate-y-1' : 'translate-y-0.5'
                  }`}
                />
              </div>
            </button>
          </div>
        </div>
        
        {/* 移动端菜单覆盖层 */}
        <div 
          className={`md:hidden fixed inset-0 bg-black/50 backdrop-blur-sm transition-opacity duration-300 ${
            isMenuOpen ? 'opacity-100 z-40' : 'opacity-0 pointer-events-none'
          }`}
          onClick={() => setIsMenuOpen(false)}
        />
        
        {/* 移动端菜单 */}
        <div 
          className={`md:hidden fixed top-16 sm:top-18 left-0 right-0 bg-background/98 backdrop-blur-xl border-b border-border shadow-2xl transform transition-all duration-300 ease-out z-50 ${
            isMenuOpen ? 'translate-y-0 opacity-100' : '-translate-y-full opacity-0'
          }`}
        >
          <div className="px-4 py-6 space-y-1 max-h-[calc(100vh-4rem)] overflow-y-auto">
            <a 
              href="#converter" 
              onClick={(e) => handleNavClick(e, 'converter')}
              className="flex items-center px-4 py-3 rounded-xl text-foreground hover:text-primary hover:bg-primary/5 transition-all duration-200 font-medium text-lg group"
            >
              <span className="mr-3 opacity-60 group-hover:opacity-100 transition-opacity">🎨</span>
              {dictionary?.nav?.converter || "AI Converter"}
            </a>
            <a 
              href="#features" 
              onClick={(e) => handleNavClick(e, 'features')}
              className="flex items-center px-4 py-3 rounded-xl text-foreground hover:text-primary hover:bg-primary/5 transition-all duration-200 font-medium text-lg group"
            >
              <span className="mr-3 opacity-60 group-hover:opacity-100 transition-opacity">✨</span>
              {dictionary?.nav?.features || "Features"}
            </a>
            <a 
              href="#styles" 
              onClick={(e) => handleNavClick(e, 'styles')}
              className="flex items-center px-4 py-3 rounded-xl text-foreground hover:text-primary hover:bg-primary/5 transition-all duration-200 font-medium text-lg group"
            >
              <span className="mr-3 opacity-60 group-hover:opacity-100 transition-opacity">🖼️</span>
              {dictionary?.nav?.gallery || "Cartoon Gallery"}
            </a>
            <a 
              href="#faq" 
              onClick={(e) => handleNavClick(e, 'faq')}
              className="flex items-center px-4 py-3 rounded-xl text-foreground hover:text-primary hover:bg-primary/5 transition-all duration-200 font-medium text-lg group"
            >
              <span className="mr-3 opacity-60 group-hover:opacity-100 transition-opacity">❓</span>
              {dictionary?.nav?.faq || "FAQ"}
            </a>
            
            {/* 移动端开始按钮 */}
            <div className="pt-4 border-t border-border/50 mt-4">
              <button 
                onClick={() => {
                  setIsMenuOpen(false)
                  setTimeout(() => {
                    document.getElementById('converter')?.scrollIntoView({ behavior: 'smooth' })
                  }, 150)
                }}
                className="w-full bg-primary text-primary-foreground px-6 py-4 rounded-xl hover:bg-primary/90 transition-all duration-200 font-semibold shadow-lg hover:shadow-xl transform hover:scale-[1.02] text-lg"
              >
                {dictionary?.nav?.startConverting || "Get Started"}
              </button>
            </div>
          </div>
        </div>
      </nav>
    </header>
  )
}