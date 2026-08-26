import { useState, useCallback, useEffect } from 'react'
import { AnimatePresence } from 'framer-motion'
import { LangProvider, useLang } from '../i18n/LangContext'
import Loader from '../components/Loader'
import Navbar from '../components/Navbar'
import Hero from '../components/Hero'
import About from '../components/About'
import Projects from '../components/Projects'
import Approach from '../components/Approach'
import Proof from '../components/Proof'
import Writing from '../components/Writing'
import Contact from '../components/Contact'
import Footer from '../components/Footer'
import CaseStudyNudge from '../components/CaseStudyNudge'
import QRLinks from '../components/QRLinks'
import { useNavigate } from 'react-router'

export const meta = () => [
  { title: 'Victor Morel — Forward Deployer Engineer | AI Systems at Scale' },
  { name: 'description', content: 'I deploy production-ready AI systems in the field — voice agents at talkr.ai, LLM pipelines, computer vision at 5M req/day. Not POCs. Systems that run.' },
  { property: 'og:title', content: 'Victor Morel — Forward Deployer Engineer | AI Systems at Scale' },
  { property: 'og:description', content: 'I deploy production AI in the field. Voice agents, LLM pipelines, vision at scale. talkr.ai, yomimanga, manju.' },
  { property: 'og:url', content: 'https://victor-morel.com/' },
]

function UAELeadLocaleSync() {
  const { lang } = useLang()
  useEffect(() => {
    window.UAELead?.setLocale(lang)
  }, [lang])
  return null
}

function HomeContent() {
  const [loaded, setLoaded] = useState(false)
  const [mounted, setMounted] = useState(false)
  const [qrOpen, setQrOpen] = useState(false)
  const navigate = useNavigate()

  // Mount flag: Loader is client-only so SSR and initial hydration agree (no mismatch)
  useEffect(() => { setMounted(true) }, [])

  const handleLoadComplete = useCallback(() => setLoaded(true), [])
  const goToCaseStudy = useCallback(() => navigate('/case/yomimanga'), [navigate])

  return (
    <>
      <UAELeadLocaleSync />
      <div className="noise-overlay" aria-hidden="true" />

      {/* Client-only overlay — content below is always in the DOM for SSR/crawlers */}
      {mounted && !loaded && <Loader onComplete={handleLoadComplete} />}

      <div className="min-h-screen bg-bg text-primary">
        <Navbar onQRLinks={() => setQrOpen(true)} />
        <main>
          <Hero />
          <Projects onCaseStudy={goToCaseStudy} />
          <About />
          <Writing />
          <Approach />
          <Proof />
          <Contact />
        </main>
        <Footer />
        <CaseStudyNudge onOpen={goToCaseStudy} />
      </div>

      <AnimatePresence>
        {qrOpen && <QRLinks onClose={() => setQrOpen(false)} />}
      </AnimatePresence>
    </>
  )
}

export default function Home() {
  return (
    <LangProvider>
      <HomeContent />
    </LangProvider>
  )
}
