// Analytics utility functions

export const GA_TRACKING_ID = 'G-7MM1YF30F8'

// Track page views
export const pageview = (url: string) => {
  if (typeof window !== 'undefined' && (window as any).gtag) {
    ;(window as any).gtag('config', GA_TRACKING_ID, {
      page_path: url,
    })
  }
}

// Track custom events
export const event = ({
  action,
  category,
  label,
  value,
}: {
  action: string
  category: string
  label?: string
  value?: number
}) => {
  if (typeof window !== 'undefined' && (window as any).gtag) {
    ;(window as any).gtag('event', action, {
      event_category: category,
      event_label: label,
      value: value,
    })
  }
}

// Track conversion events
export const trackConversion = (conversionType: string, metadata?: any) => {
  event({
    action: 'conversion',
    category: 'engagement',
    label: conversionType,
  })
  
  // Track custom conversion data
  if (metadata) {
    event({
      action: `conversion_${conversionType}`,
      category: 'conversion_data',
      label: JSON.stringify(metadata),
    })
  }
}

// Track image upload
export const trackImageUpload = (fileType: string, fileSize: number) => {
  event({
    action: 'image_upload',
    category: 'conversion',
    label: fileType,
    value: fileSize,
  })
}

// Track style selection
export const trackStyleSelection = (styleName: string) => {
  event({
    action: 'style_selection',
    category: 'conversion',
    label: styleName,
  })
}

// Track conversion completion
export const trackConversionComplete = (styleName: string, duration: number) => {
  event({
    action: 'conversion_complete',
    category: 'conversion',
    label: styleName,
    value: duration,
  })
}

// Track download
export const trackDownload = (styleName: string) => {
  event({
    action: 'download',
    category: 'conversion',
    label: styleName,
  })
}