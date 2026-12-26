import { WhatsApp, Email } from '../components/Contact'
import { localized } from '../site'
import { useEffect, useRef, useState } from 'react'
import { useOutletContext } from 'react-router'
import Header from '../components/Header'
import SoundSwitch from '../flight/SoundSwitch'
import { useFlight } from '../flight/useFlight'

function Chapter({ children, ...props }) {
  return (
    <section {...props} tabIndex={-1}>
      <div className="stage">{children}</div>
    </section>
  )
}

function Paris() {
  const [now, setNow] = useState('')
  useEffect(() => {
    const fmt = new Intl.DateTimeFormat('fr-FR', {
      hour: '2-digit',
      minute: '2-digit',
      timeZone: 'Europe/Paris',
    })
    const tick = () => setNow(fmt.format(new Date()))
    tick()
    const id = setInterval(tick, 15000)
    return () => clearInterval(id)
  }, [])
  const [h, m] = (now || '00:00').split(':').map(Number)
  return (
    <div className="place">
      <svg viewBox="0 0 20 20" aria-hidden="true">
        <circle cx="10" cy="10" r="9" />
        <path transform={`rotate(${h * 30 + m / 2} 10 10)`} d="M10 10V5" />
        <path transform={`rotate(${m * 6} 10 10)`} d="M10 10V3" />
      </svg>
      Paris, FR <time>{now}</time>
    </div>
  )
}

export default function Home() {
  const { fr } = useOutletContext()
  const sound = useRef({ engine: null, progress: 0 }).current
  const active = useFlight(sound)
  const rail = [
    ['victor', 'Victor Morel'],
    ['powerx', 'PowerX'],
    ['talkr', 'Talkr.ai'],
    ['edf', 'EDF'],
    ['naval', 'Naval Group'],
    ['mozilla', 'Mozilla'],
    ['genesys', 'Genesys'],
    ['ces', '4 × CES'],
    ['chiffres', fr ? 'En chiffres' : 'In numbers'],
    ['projets', fr ? 'Autres projets' : 'Other projects'],
    ['contact', 'Contact'],
  ]
  const next = (active + 1) % rail.length
  const cue =
    next === 0
      ? fr
        ? 'Retour en haut'
        : 'Back to top'
      : active
        ? fr
          ? 'Suite'
          : 'Next'
        : fr
          ? 'Défiler'
          : 'Scroll'
  const current = active >= 2 && active <= 8 ? 'talkr' : rail[active][0]
  return (
    <>
      <svg
        className="symbols"
        aria-hidden="true"
        xmlns="http://www.w3.org/2000/svg"
      >
        <symbol id="arrow" viewBox="0 0 24 24">
          <path
            fill="none"
            stroke="currentColor"
            strokeWidth="1.65"
            d="M4 20 20 4M4 4h16v16"
          />
        </symbol>
        <symbol id="down" viewBox="0 0 24 24">
          <path
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            d="M12 1v21M3 13l9 9 9-9"
          />
        </symbol>
      </svg>
      <div id="sky" aria-hidden="true">
        <canvas></canvas>
      </div>

      <Header active={'#' + current} />
      <main>
        <Chapter className="chapter" id="victor">
          <div className="name">
            <h1>
              Victor <br />
              Morel
            </h1>
            <p className="role">
              COO <span>{fr ? 'chez' : 'at'}</span>{' '}
              <a href="#powerx">
                PowerX
                <svg aria-hidden="true">
                  <use href="#arrow" />
                </svg>
              </a>
            </p>
          </div>
          <blockquote>
            <svg viewBox="0 0 40 30" aria-hidden="true">
              <path
                fill="currentColor"
                d="M0 29V16Q0 3 16 0v5Q7 7 7 15h9v14ZM22 29V16Q22 3 38 0v5Q29 7 29 15h9v14Z"
              />
            </svg>
            <p>
              {fr
                ? 'La meilleure technologie ne vaut rien sans distribution. Je mets la technologie au service de la distribution.'
                : 'The best technology is worthless without distribution. I put tech at the service of distribution.'}
            </p>
          </blockquote>
        </Chapter>
        <Chapter className="chapter" id="powerx">
          <div className="copy">
            <h2>PowerX</h2>
            <p>
              {fr
                ? 'Je suis COO de PowerX. Notre portefeuille crypto réunit fil social, messagerie, vidéo et échange d’actifs sous une même identité. Chacun garde le contrôle de ses clés.'
                : 'I’m COO at PowerX. Our self-custodial wallet brings a social feed, messaging, video and crypto exchange together under one identity.'}
            </p>
            <a
              className="next"
              href="https://www.powerx.one"
              target="_blank"
              rel="noopener"
            >
              powerx.one
              <svg aria-hidden="true">
                <use href="#arrow" />
              </svg>
            </a>
          </div>
        </Chapter>
        <Chapter className="chapter right" id="talkr">
          <div className="copy">
            <h2>Talkr.ai</h2>
            <p>
              {fr
                ? 'J’ai cofondé Talkr.ai, une startup française d’IA vocale, dont j’ai été le CTO.'
                : 'I co-founded Talkr.ai, a French voice AI startup, and served as its CTO.'}
            </p>
            <a className="next" href="#edf">
              <span>
                {fr ? 'L’IA vocale sur le terrain' : 'Voice AI in practice'}
              </span>
              <svg aria-hidden="true">
                <use href="#down" />
              </svg>
            </a>
          </div>
        </Chapter>
        <Chapter className="chapter" id="edf">
          <div className="copy">
            <h2>EDF</h2>
            <p>
              {fr
                ? 'Avec Talkr.ai, nous avons lancé les assistants vocaux des centres d’appels d’EDF, puis accompagné leur montée en charge.'
                : 'At Talkr.ai, we launched and scaled voice assistants for EDF’s call centers.'}
            </p>
          </div>
        </Chapter>
        <Chapter className="chapter high" id="naval">
          <div className="copy">
            <h2>Naval Group</h2>
            <p>
              {fr
                ? 'Chez Talkr.ai, nous avons développé une application pour transmettre des informations critiques en temps réel et un chatbot pour former les équipages.'
                : 'At Talkr.ai, we built an app to deliver critical information in real time and a chatbot to train crews.'}
            </p>
          </div>
        </Chapter>
        <Chapter className="chapter right" id="mozilla">
          <div className="copy">
            <h2>Mozilla</h2>
            <p>
              {fr
                ? 'Avec Talkr.ai, j’ai contribué à Common Voice, la base ouverte d’enregistrements vocaux de Mozilla.'
                : 'With Talkr.ai, I contributed to Common Voice, Mozilla’s open collection of voice recordings.'}
            </p>
          </div>
        </Chapter>
        <Chapter className="chapter" id="genesys">
          <div className="copy">
            <h2>Genesys</h2>
            <p>
              {fr
                ? 'Nous avons entièrement intégré Talkr.ai à Genesys Cloud.'
                : 'We fully integrated Talkr.ai with Genesys Cloud.'}
            </p>
          </div>
        </Chapter>
        <Chapter className="chapter high" id="ces">
          <div className="copy">
            <h2>
              4 <span>×</span> CES
            </h2>
            <p>{fr ? 'Las Vegas, Nevada.' : 'Las Vegas, Nevada.'}</p>
            <p>
              {fr
                ? 'J’ai présenté les solutions d’IA vocale de Talkr.ai lors de quatre éditions du CES.'
                : 'I presented Talkr.ai’s voice AI solutions at four editions of CES.'}
            </p>
          </div>
        </Chapter>
        <Chapter
          className="chapter right"
          id="chiffres"
          aria-label={fr ? 'En chiffres' : 'In numbers'}
        >
          <div className="copy">
            <dl>
              <div>
                <dt>
                  10K<span>+</span>
                </dt>
                <dd>{fr ? 'utilisateurs' : 'users'}</dd>
              </div>
              <div>
                <dt>
                  5M<span>+</span>
                </dt>
                <dd>{fr ? 'requêtes par jour' : 'requests per day'}</dd>
              </div>
              <div>
                <dt>
                  5<span>+</span>
                </dt>
                <dd>{fr ? 'produits créés' : 'products built'}</dd>
              </div>
            </dl>
          </div>
        </Chapter>
        <Chapter
          className="chapter right"
          id="projets"
          aria-label={fr ? 'Autres projets' : 'Other projects'}
        >
          <div className="copy">
            <article>
              <h2>Cadence</h2>
              <p>
                {fr
                  ? 'Coaching par IA sur iOS et Android.'
                  : 'AI coaching on iOS and Android.'}
              </p>
            </article>
            <article>
              <h2>Yunaza</h2>
              <p>
                {fr
                  ? 'Une application d’IA pour mieux se connaître et comprendre ses relations. Bientôt disponible.'
                  : 'An AI app for self-reflection and relationships. Coming soon.'}
              </p>
            </article>
            <article>
              <h2>
                <a href="https://manju.pro" target="_blank" rel="noopener">
                  manju.pro
                  <svg aria-hidden="true">
                    <use href="#arrow" />
                  </svg>
                </a>
              </h2>
              <p>
                {fr
                  ? 'Traduction en temps réel directement dans les images.'
                  : 'Real-time translation directly inside images.'}
              </p>
            </article>
          </div>
        </Chapter>
        <Chapter className="chapter" id="contact">
          <div className="copy">
            <h2>Victor Morel</h2>
            <p>
              {fr
                ? 'Français, basé à Paris. J’ai enseigné à l’EPSI de 2021 à 2023.'
                : 'French, based in Paris. I taught at EPSI from 2021 to 2023.'}
            </p>
            <p>
              {fr
                ? 'Je pratique toujours le reverse engineering et l’optimisation extrême.'
                : 'I still work on reverse engineering and extreme optimization.'}
            </p>
            <div className="links">
              <WhatsApp />
              <Email fr={fr} />
              <span className="contact-links">
                <a href={localized('/about', fr)}>
                  {fr ? 'À propos' : 'About'}
                  <svg aria-hidden="true">
                    <use href="#arrow" />
                  </svg>
                </a>
                <a href={localized('/blog', fr)}>
                  Blog
                  <svg aria-hidden="true">
                    <use href="#arrow" />
                  </svg>
                </a>
                <a
                  href="https://www.linkedin.com/in/victor-morel-pro"
                  target="_blank"
                  rel="noopener"
                >
                  LinkedIn
                  <svg aria-hidden="true">
                    <use href="#arrow" />
                  </svg>
                </a>
              </span>
            </div>
          </div>
        </Chapter>
      </main>
      <aside id="rail">
        {rail.map(([id, name], index) => (
          <a
            key={id}
            href={'#' + id}
            aria-current={index === active ? 'step' : undefined}
          >
            <span>{name}</span>
          </a>
        ))}
      </aside>
      <footer>
        <a href={'#' + rail[next][0]} id="advance">
          <span className="circle">
            <svg aria-hidden="true">
              <use href="#down" />
            </svg>
          </span>
          <span>{cue}</span>
        </a>
        <SoundSwitch sound={sound} fr={fr} />
        <Paris />
      </footer>
    </>
  )
}
