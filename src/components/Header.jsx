import { WhatsApp } from './Contact'
import { useEffect, useState } from 'react'
import { localized } from '../site'
import { Link, useOutletContext } from 'react-router'

export default function Header({ active }) {
  const { path, fr } = useOutletContext()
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
        [localized('/', fr), fr ? 'Accueil' : 'Home'],
        [localized('/blog', fr), 'Blog'],
        [localized('/about', fr), fr ? 'À propos' : 'About'],
        [localized('/', fr) + '#contact', 'Contact'],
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
        href={home ? '#victor' : localized('/', fr)}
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
        <WhatsApp onClick={() => setOpen(false)} />
        <div className="languages">
          <Link
            to={localized(path, true)}
            preventScrollReset
            lang="fr"
            aria-label="FR · Français"
            aria-current={fr ? 'page' : undefined}
          >
            FR
          </Link>
          <span aria-hidden="true">/</span>
          <Link
            to={path}
            preventScrollReset
            lang="en"
            aria-label="EN · English"
            aria-current={!fr ? 'page' : undefined}
          >
            EN
          </Link>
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
