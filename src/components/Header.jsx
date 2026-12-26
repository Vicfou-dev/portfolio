import { useEffect, useState } from 'react'
import { useOutletContext } from 'react-router'

export default function Header({ active }) {
  const { lang, choose, fr } = useOutletContext()
  const [open, setOpen] = useState(false)
  const home = active !== undefined
  const links = home
    ? [
        ['#powerx', 'PowerX'],
        ['#talkr', fr ? 'Parcours' : 'Experience'],
        ['#projets', fr ? 'Projets' : 'Projects'],
        ['#contact', 'Contact'],
      ]
    : [
        ['/', fr ? 'Accueil' : 'Home'],
        ['/blog', 'Blog'],
        ['/case/yomimanga', fr ? 'Étude de cas' : 'Case study'],
        ['/#contact', 'Contact'],
      ]
  useEffect(() => {
    if (!open) return
    const background = document.querySelectorAll('main, #rail, footer')
    background.forEach((node) => {
      node.inert = true
    })
    document.querySelector('#nav a')?.focus({ preventScroll: true })
    const desktop = matchMedia('(min-width: 761px) and (aspect-ratio > 1/1)')
    const reset = () => setOpen(false)
    desktop.addEventListener('change', reset)
    const close = (e) => {
      if (e.key === 'Escape') {
        setOpen(false)
        document.getElementById('toggle').focus()
      }
    }
    window.addEventListener('keydown', close)
    return () => {
      background.forEach((node) => {
        node.inert = false
      })
      desktop.removeEventListener('change', reset)
      window.removeEventListener('keydown', close)
    }
  }, [open])
  return (
    <header className={open ? 'menu' : ''}>
      <a
        className="brand"
        href={home ? '#victor' : '/'}
        onClick={() => setOpen(false)}
        aria-label="Victor Morel"
      >
        <svg viewBox="0 0 77 40" aria-hidden="true">
          <path
            fill="currentColor"
            d="M0 2h11l10 21L31 2h11L24 38h-6ZM29 38 47 2h5l8 17L69 2h7v36H66V22l-7 13-10-18-10 21Z"
          />
        </svg>
      </a>
      <nav id="nav">
        {links.map(([href, label]) => (
          <a
            key={href}
            href={href}
            aria-current={href === active ? 'location' : undefined}
            onClick={() => setOpen(false)}
          >
            {label}
          </a>
        ))}
      </nav>
      <div className="tools">
        <div className="languages">
          <button
            lang="fr"
            aria-label="Français"
            aria-pressed={lang === 'fr'}
            onClick={() => choose('fr')}
          >
            FR
          </button>
          <span>/</span>
          <button
            lang="en"
            aria-label="English"
            aria-pressed={lang === 'en'}
            onClick={() => choose('en')}
          >
            EN
          </button>
        </div>
        <button
          id="toggle"
          aria-expanded={open}
          aria-controls="nav"
          aria-label="Menu"
          onClick={() => setOpen(!open)}
        >
          <i />
          <i />
        </button>
      </div>
    </header>
  )
}
