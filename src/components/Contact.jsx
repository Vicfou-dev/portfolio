import { useState } from 'react'
import { useOutletContext } from 'react-router'

const email = 'victormorel.pro@gmail.com'

export function WhatsApp({ onClick, inline = false }) {
  const { fr } = useOutletContext()
  const message = fr
    ? 'Bonjour Victor, je viens de victor-morel.com.'
    : 'Hi Victor, I found you on victor-morel.com.'
  return (
    <a
      className={inline ? undefined : 'whatsapp'}
      href={'https://wa.me/33631439810?text=' + encodeURIComponent(message)}
      target="_blank"
      rel="noopener"
      onClick={onClick}
      aria-label={
        fr
          ? 'Écrire à Victor sur WhatsApp (nouvel onglet)'
          : 'Message Victor on WhatsApp (new tab)'
      }
    >
      {!inline && (
        <svg aria-hidden="true" viewBox="0 0 42 42">
          <path fill="#fa4619" d="M0 0H30L42 12V42H0Z" />
          <path fill="#b9290b" d="M30 0V12H42Z" />
          <path
            fill="none"
            stroke="#fff8eb"
            strokeWidth="2.2"
            d="M10.8 27.4A12.3 12.3 0 1 1 15.3 32L9 33.8Z"
          />
          <path
            fill="#fff8eb"
            d="M14.2 16.3Q14.8 14.8 16 14.8H18L20 19.1 18.3 21Q19.8 24.1 22.85 25.1L24.7 23 29 25Q29 29.1 24.7 29C20 28.6 12 21.1 14.2 16.3Z"
          />
        </svg>
      )}
      WhatsApp
    </a>
  )
}

export function Email({ fr }) {
  const [result, setResult] = useState('')
  async function copy() {
    try {
      await navigator.clipboard.writeText(email)
      setResult(fr ? 'Copié' : 'Copied')
    } catch {
      setResult(fr ? 'Copie impossible' : 'Copy failed')
    }
    setTimeout(() => setResult(''), 2400)
  }
  return (
    <span className="email-copy">
      <a href={'mailto:' + email}>{email}</a>
      <button
        type="button"
        aria-label={fr ? 'Copier l’adresse e-mail' : 'Copy email address'}
        onClick={copy}
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
        >
          <rect x="8" y="8" width="13" height="13" rx="1" />
          <path d="M15 5V3H3V15H5" />
        </svg>
        <span role="status">{result}</span>
      </button>
    </span>
  )
}
