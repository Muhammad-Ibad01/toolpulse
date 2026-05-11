import { motion } from 'framer-motion'

export default function SectionHeading({
  eyebrow,
  title,
  description,
  align = 'center',
  dark = false,
  titleId,
}) {
  const alignClass =
    align === 'left'
      ? 'text-left items-start'
      : 'text-center items-center mx-auto'

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-80px' }}
      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
      className={`mb-12 flex max-w-2xl flex-col gap-3 sm:mb-16 ${alignClass}`}
    >
      {eyebrow ? (
        <span
          className={`inline-flex w-fit rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-wider ${
            dark
              ? 'bg-white/10 text-indigo-200 ring-1 ring-white/15'
              : 'bg-indigo-500/10 text-indigo-700 ring-1 ring-indigo-500/15'
          }`}
        >
          {eyebrow}
        </span>
      ) : null}
      <h2
        id={titleId}
        className={`text-balance text-3xl font-semibold tracking-tight sm:text-4xl ${
          dark ? 'text-white' : 'text-slate-900'
        }`}
      >
        {title}
      </h2>
      {description ? (
        <p
          className={`text-pretty text-base leading-relaxed sm:text-lg ${
            dark ? 'text-slate-300' : 'text-slate-600'
          }`}
        >
          {description}
        </p>
      ) : null}
    </motion.div>
  )
}
