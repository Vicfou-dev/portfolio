import { useOutletContext } from 'react-router'
import { Reading } from '../components/Reading'
import { panels, frenchPanels } from '../data/case'

export const handle = {
  metadata: (fr) => [
    fr
      ? 'yomimanga — Étude de cas | Victor Morel'
      : 'yomimanga — Case study | Victor Morel',
    fr
      ? 'Comment j’ai conçu et fait évoluer yomimanga pour traiter plus de cinq millions de requêtes par jour.'
      : 'How I built and scaled yomimanga to handle over five million daily requests using PHP, Redis and a CDN.',
  ],
}

export default function Case() {
  const { fr } = useOutletContext()
  return (
    <Reading>
      <div className="mast">
        <h1>yomimanga</h1>
        <p>
          {fr
            ? 'Une plateforme de lecture de mangas qui traite plus de cinq millions de requêtes par jour.'
            : 'A manga reading platform serving over five million requests a day.'}
        </p>
        <div className="byline">2025 · PHP · MySQL · Redis · CDN</div>
      </div>
      {(fr ? frenchPanels : panels).map((panel) => (
        <div className="part" key={panel.label}>
          <strong>{panel.label}</strong>
          <div className="body-copy">
            <h2>{panel.headline}</h2>
            {panel.body?.map((text) => (
              <p key={text}>{text}</p>
            ))}
            {panel.list && (
              <ul>
                {panel.list.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            )}
            {panel.quote && <q>{panel.quote}</q>}
          </div>
        </div>
      ))}
      <div className="part">
        <strong>{fr ? 'Résultats' : 'Results'}</strong>
        <div className="body-copy">
          <h2>
            {fr
              ? 'Un système conçu pour durer.'
              : 'A system built to last, running at scale.'}
          </h2>
          <ul>
            <li>
              5M+{' '}
              {fr
                ? 'requêtes par jour en production'
                : 'daily requests in production'}
            </li>
            <li>
              {fr
                ? '100 % de disponibilité pendant les pics de trafic'
                : '100% uptime under peak traffic'}
            </li>
            <li>
              {fr
                ? 'Un seul ingénieur pour le développement et la maintenance'
                : 'One engineer for development and maintenance'}
            </li>
          </ul>
          <a href="https://yomimanga.com" rel="noopener" target="_blank">
            yomimanga.com ↗
          </a>
        </div>
      </div>
    </Reading>
  )
}
