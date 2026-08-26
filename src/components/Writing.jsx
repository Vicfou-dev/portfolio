import { useRef } from 'react'
import { motion, useInView } from 'framer-motion'
import { Link } from 'react-router'
import { articles } from '../data/articles'
import { useLang } from '../i18n/LangContext'

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: (i) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, delay: i * 0.1, ease: 'easeOut' },
  }),
}

const latest = [...articles]
  .sort((a, b) => new Date(b.date) - new Date(a.date))
  .slice(0, 4)

export default function Writing() {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-80px' })
  const { t, lang } = useLang()
  const locale = lang === 'fr' ? 'fr-FR' : 'en-US'

  return (
    <section id="writing" ref={ref} className="relative py-32 section-padding" aria-label="Writing">
      <div className="max-w-6xl mx-auto">

        <motion.div
          initial="hidden" animate={inView ? 'visible' : 'hidden'}
          variants={fadeUp} custom={0}
          className="flex items-center gap-3 mb-16"
        >
          <span className="font-mono text-accent text-xs tracking-[0.3em] uppercase">
            {t('writing_label')}
          </span>
          <div className="h-px bg-border flex-1 max-w-xs" />
        </motion.div>

        <motion.div
          initial="hidden" animate={inView ? 'visible' : 'hidden'}
          variants={fadeUp} custom={1}
          className="grid md:grid-cols-2 gap-16 items-start mb-16"
        >
          <h2 className="text-2xl md:text-3xl font-light text-primary leading-snug">
            {t('writing_h2_1')}<br />
            <span className="text-accent">{t('writing_h2_2')}</span>
          </h2>
          <p className="text-secondary leading-relaxed">{t('writing_sub')}</p>
        </motion.div>

        <div className="grid md:grid-cols-2 gap-px bg-border">
          {latest.map((article, i) => (
            <motion.article
              key={article.slug}
              initial="hidden" animate={inView ? 'visible' : 'hidden'}
              variants={fadeUp} custom={i + 2}
              className="bg-bg p-8 group hover:bg-surface transition-colors duration-300"
            >
              <div className="flex items-center gap-3 mb-4 flex-wrap">
                {article.tags.slice(0, 3).map((tag) => (
                  <span
                    key={tag}
                    className="font-mono text-[11px] px-2 py-0.5 border border-border text-muted rounded-sm"
                  >
                    {tag}
                  </span>
                ))}
                <span className="font-mono text-[11px] text-muted ml-auto">
                  {article.readTime} {t('writing_read')}
                </span>
              </div>

              <h3 className="text-lg font-light text-primary mb-3 leading-snug group-hover:text-accent transition-colors duration-300">
                <Link to={`/blog/${article.slug}`}>{article.title}</Link>
              </h3>
              <p className="text-secondary text-sm leading-relaxed mb-6">{article.description}</p>

              <div className="flex items-center justify-between">
                <span className="font-mono text-xs text-muted">
                  {new Date(article.date).toLocaleDateString(locale, {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                  })}
                </span>
                <Link
                  to={`/blog/${article.slug}`}
                  className="flex items-center gap-2 font-mono text-xs text-accent hover:gap-3 transition-all duration-200"
                >
                  {t('writing_read_article')}
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                  </svg>
                </Link>
              </div>
            </motion.article>
          ))}
        </div>

        <motion.div
          initial="hidden" animate={inView ? 'visible' : 'hidden'}
          variants={fadeUp} custom={6}
          className="mt-12"
        >
          <Link
            to="/blog"
            className="inline-flex items-center gap-2 font-mono text-sm text-accent hover:gap-3 transition-all duration-200"
          >
            {t('writing_all')} ({articles.length})
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
            </svg>
          </Link>
        </motion.div>

      </div>
    </section>
  )
}
