"use client"

import Script from 'next/script'
import { useEffect } from 'react'
import { GA_TRACKING_ID } from '@/lib/analytics'

export default function GoogleAnalytics() {
  useEffect(() => {
    // Initialize the dataLayer
    window.dataLayer = window.dataLayer || []
    
    // Define gtag function
    function gtag() {
      window.dataLayer.push(arguments)
    }
    
    // Make gtag available globally
    window.gtag = gtag
    
    // Send page view
    gtag('js', new Date())
    gtag('config', GA_TRACKING_ID, {
      send_page_view: true,
      // Optional: Add custom dimensions
      custom_map: {
        'dimension1': 'user_type',
        'dimension2': 'conversion_status'
      }
    })
  }, [])
  
  return (
    <>
      {/* Google AdSense */}
      <Script
        async
        src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-5615106934708024"
        crossOrigin="anonymous"
        strategy="afterInteractive"
      />
      
      {/* Google Analytics */}
      <Script
        async
        src={`https://www.googletagmanager.com/gtag/js?id=${GA_TRACKING_ID}`}
        strategy="afterInteractive"
      />
      
      {/* Initialize data layer */}
      <Script id="google-analytics-init" strategy="afterInteractive">
        {`
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          window.gtag = gtag;
        `}
      </Script>
    </>
  )
}