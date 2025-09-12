import { getDictionary } from '@/lib/get-dictionary'
import { I18nProvider } from '@/lib/i18n-provider'
import type { Locale } from '@/i18n.config'

// 生成静态参数
export async function generateStaticParams() {
  return [
    { locale: 'en' },
    { locale: 'zh' }
  ]
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode
  params: { locale: Locale }
}) {
  const { locale } = await params
  const dictionary = await getDictionary(locale)

  return (
    <I18nProvider locale={locale} dictionary={dictionary}>
      <div lang={locale}>
        {children}
      </div>
    </I18nProvider>
  )
}
