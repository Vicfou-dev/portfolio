export const panels = [
  {
    label: 'Context',
    headline: 'A platform designed for scale from day one.',
    body: [
      'yomimanga is a manga reading platform built to deliver a fast, seamless experience — even under heavy traffic.',
      'Unlike most platforms in the space, it was designed with performance as the primary constraint, not an afterthought.',
    ],
  },
  {
    label: 'The Problem',
    headline: 'Most manga platforms struggle with performance.',
    body: [
      'Slow load times, broken reading flows, and infrastructure that collapses under traffic spikes.',
      'Existing platforms were built to serve content — not to handle millions of concurrent requests gracefully.',
    ],
    quote: '"They\'re built like content sites — not high-traffic systems."',
  },
  {
    label: 'The Approach',
    headline: 'I approached this as a systems problem, not a product problem.',
    body: [
      "The goal wasn't just to display manga — it was to build a platform that could handle millions of requests, stay fast under load, and deliver a reading experience that respects the art.",
      'Every architectural decision was made through one lens: what happens when this gets 10x more traffic?',
    ],
  },
  {
    label: 'Architecture',
    headline: 'Performance-first, from the ground up.',
    body: [
      'Every layer of the stack was chosen and tuned for speed, reliability, and scale. No wasted steps, no default configurations.',
    ],
    list: [
      'PHP backend — optimized for high concurrency',
      'Redis — aggressive caching layer',
      'CDN — static assets served at the edge',
      'Database — every query reviewed and tuned',
    ],
  },
  {
    label: 'Scaling',
    headline:
      "Scaling isn't about adding more — it's about removing bottlenecks.",
    body: [
      "Getting to 5M+ daily requests didn't happen at launch. It required continuous optimization cycles driven by real usage data.",
    ],
    list: [
      'Aggressive caching strategies tuned to real request patterns',
      'Database query profiling and index optimization under load',
      'Infrastructure adjustments based on peak traffic analysis',
      'Monitoring and alerting before users notice degradation',
    ],
  },
  {
    label: 'Key Decisions',
    headline: 'The decisions that made the difference.',
    list: [
      'Prioritize performance over feature complexity at every decision point.',
      'Design for caching from the start — not as an afterthought.',
      'Optimize for real user behavior, not assumptions or benchmarks.',
      'Iterate based on live traffic data, not theory.',
    ],
  },
  {
    label: 'What I Learned',
    headline: 'Building at scale changes how you think about systems.',
    body: [
      'yomimanga reinforced one core idea: performance is a product decision, not a technical afterthought.',
      'Building and maintaining a system at this scale solo meant learning to make decisions with incomplete information, prioritize ruthlessly, and optimize based on real signals rather than assumptions.',
    ],
    quote:
      '"Real-world systems don\'t break because of missing features — they break because they weren\'t designed for usage."',
  },
]

export const frenchPanels = [
  {
    label: 'Contexte',
    headline: 'Une plateforme conçue pour la montée en charge dès le départ.',
    body: [
      'yomimanga est une plateforme de lecture de mangas conçue pour offrir une lecture fluide, même lors des pics de trafic.',
      'La performance a guidé la conception dès le début.',
    ],
  },
  {
    label: 'Le problème',
    headline: 'Les performances limitent la plupart des plateformes de mangas.',
    body: [
      'Temps de chargement trop longs, interruptions de lecture, infrastructure qui cède lors des pics de trafic.',
      'Les plateformes existantes ont été conçues pour diffuser du contenu. Elles peinent à gérer des millions de requêtes simultanées.',
    ],
    quote:
      '« Elles ont été conçues comme des sites de contenu, sans anticiper un trafic élevé. »',
  },
  {
    label: 'Approche',
    headline: 'J’ai abordé la question sous l’angle des systèmes.',
    body: [
      'Il fallait afficher les mangas, traiter des millions de requêtes, rester rapide sous charge et respecter le dessin.',
      'Chaque décision d’architecture partait de la même question. Que se passera-t-il quand le trafic sera multiplié par dix ?',
    ],
  },
  {
    label: 'Architecture',
    headline: 'La performance dès les fondations.',
    body: [
      'J’ai choisi et réglé chaque composant pour la vitesse, la fiabilité et la montée en charge.',
    ],
    list: [
      'Serveur PHP optimisé pour les requêtes simultanées',
      'Mise en cache intensive avec Redis',
      'Fichiers statiques servis au plus près des lecteurs par le CDN',
      'Vérification et optimisation de chaque requête en base de données',
    ],
  },
  {
    label: 'Montée en charge',
    headline: 'Éliminer les goulets d’étranglement.',
    body: [
      'Il a fallu plusieurs cycles d’optimisation fondés sur les usages réels pour dépasser cinq millions de requêtes par jour.',
    ],
    list: [
      'Adapter la mise en cache aux requêtes observées',
      'Profiler les requêtes et optimiser les index sous charge',
      'Ajuster l’infrastructure en fonction des pics de trafic',
      'Détecter les ralentissements avant que les lecteurs les remarquent',
    ],
  },
  {
    label: 'Choix clés',
    headline: 'Les décisions qui ont fait la différence.',
    list: [
      'Privilégier la performance dans chaque arbitrage fonctionnel.',
      'Intégrer le cache à la conception dès le début.',
      'Optimiser à partir du comportement réel des lecteurs.',
      'Faire évoluer la plateforme à partir des données du trafic en production.',
    ],
  },
  {
    label: 'Enseignements',
    headline: 'Le volume change la façon de concevoir les systèmes.',
    body: [
      'yomimanga a renforcé ma conviction que la performance relève des décisions produit.',
      'Concevoir et maintenir seul un système à cette échelle m’a appris à décider avec des informations partielles, à définir des priorités strictes et à optimiser à partir de signaux réels.',
    ],
    quote:
      '« Les systèmes cèdent quand leur conception ne tient pas compte des usages réels. »',
  },
]
