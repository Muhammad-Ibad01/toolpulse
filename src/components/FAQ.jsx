import { useId, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ChevronDown } from 'lucide-react'
import { faqItems } from '../data/siteContent'
import Container from './layout/Container'
import SectionHeading from './ui/SectionHeading'

export default function FAQ() {
  const [openId, setOpenId] = useState(faqItems[0]?.id ?? null)
  const baseId = useId()

  return (
    <section
      id="faq"
      className="border-t border-slate-200/80 bg-slate-50 py-20 sm:py-24"
      aria-labelledby="faq-heading"
    >
      <Container>
        <SectionHeading
          eyebrow="FAQ"
          title="Answers procurement asks first"
          description="Straight talk on independence, refresh cadence, and how we handle partner economics."
          titleId="faq-heading"
        />

        <div className="mx-auto max-w-3xl divide-y divide-slate-200/90 rounded-3xl border border-slate-200/90 bg-white px-2 shadow-card ring-1 ring-slate-900/5 sm:px-0">
          {faqItems.map((item) => {
            const isOpen = openId === item.id
            const panelId = `${baseId}-${item.id}-panel`
            const buttonId = `${baseId}-${item.id}-button`

            return (
              <div key={item.id} className="px-4 sm:px-6">
                <h3 className="text-base font-medium">
                  <button
                    id={buttonId}
                    type="button"
                    className="flex w-full items-center justify-between gap-4 py-5 text-left text-slate-900 outline-none transition hover:text-indigo-700 focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => setOpenId(isOpen ? null : item.id)}
                  >
                    <span className="text-pretty pr-2">{item.q}</span>
                    <motion.span
                      animate={{ rotate: isOpen ? 180 : 0 }}
                      transition={{ duration: 0.25 }}
                      className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-600"
                    >
                      <ChevronDown className="h-4 w-4" aria-hidden />
                    </motion.span>
                  </button>
                </h3>
                <AnimatePresence initial={false}>
                  {isOpen ? (
                    <motion.div
                      id={panelId}
                      role="region"
                      aria-labelledby={buttonId}
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                      className="overflow-hidden"
                    >
                      <p className="pb-5 text-sm leading-relaxed text-slate-600">
                        {item.a}
                      </p>
                    </motion.div>
                  ) : null}
                </AnimatePresence>
              </div>
            )
          })}
        </div>
      </Container>
    </section>
  )
}
