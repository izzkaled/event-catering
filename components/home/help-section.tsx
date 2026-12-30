'use client'

import Link from 'next/link'
import { IconWhatsApp } from '@/components/brand-icons'
import { Button } from '@/components/ui/button'
import { useLanguage } from '@/components/language-provider'
import { whatsappHref } from '@/lib/whatsapp'

const QA = [
  {
    ar: ['من يقدّم الضيافة؟', 'شركات ضيافة في مسقط. اسم الشركة مكتوب على كل باقة، ونحن ننسق معها طلبك.'],
    en: ['Who provides the catering?', 'Catering companies in Muscat. The company name is on every package, and we coordinate your order with them.'],
  },
  {
    ar: ['هل أدفع عند إرسال الطلب؟', 'لا. نراجع الطلب ونؤكد لك السعر النهائي أولًا، ثم تدفع.'],
    en: ['Do I pay when I send the request?', 'No. We review it and confirm the final price first, then you pay.'],
  },
  {
    ar: ['أين توصلون؟', 'مسقط القديمة، مطرح، بوشر، العامرات، السيب وقريات.'],
    en: ['Where do you deliver?', 'Old Muscat, Mutrah, Bausher, Al Amerat, Seeb and Quriyat.'],
  },
] as const

export function HelpSection() {
  const { lang } = useLanguage()
  const isAr = lang === 'ar'

  return (
    <section className="border-t border-border bg-brand-cream py-10 sm:py-14">
      <div className="site-container grid gap-8 md:grid-cols-[1.4fr_1fr] md:items-center">
        <dl className="space-y-5">
          {QA.map((item) => (
            <div key={item.en[0]}>
              <dt className="font-ios text-lg font-semibold text-brand-palm">{item[lang][0]}</dt>
              <dd className="mt-1 leading-relaxed text-[var(--ink-soft)]">{item[lang][1]}</dd>
            </div>
          ))}
          <Link href="/faq" className="inline-block font-semibold text-brand-palm underline underline-offset-4">
            {isAr ? 'كل الأسئلة الشائعة' : 'All frequently asked questions'}
          </Link>
        </dl>

        <div className="rounded-2xl border border-[var(--line)] bg-white p-5 sm:p-6">
          <h2 className="font-ios text-xl font-semibold">
            {isAr ? 'محتار؟ اسألنا' : 'Not sure? Ask us'}
          </h2>
          <p className="mt-1.5 leading-relaxed text-[var(--ink-soft)]">
            {isAr
              ? 'أرسل لنا نوع المناسبة وعدد الضيوف، ونرشح لك باقة مناسبة.'
              : 'Send us the occasion and guest count and we will suggest a package.'}
          </p>
          <Button
            render={
              <a
                href={whatsappHref(
                  isAr ? 'مرحبًا، أحتاج مساعدة في اختيار باقة ضيافة.' : 'Hello, I need help choosing a catering package.',
                )}
                target="_blank"
                rel="noopener noreferrer"
              />
            }
            nativeButton={false}
            size="lg"
            className="mt-4 w-full bg-[#128C7E] text-white hover:bg-[#0f7a6e]"
          >
            <IconWhatsApp className="size-5" />
            {isAr ? 'اسألنا على واتساب' : 'Ask on WhatsApp'}
          </Button>
        </div>
      </div>
    </section>
  )
}
