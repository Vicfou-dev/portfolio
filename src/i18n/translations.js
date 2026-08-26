export const translations = {
  en: {
    // ── Navbar ──────────────────────────────────────────────
    nav_about: 'About',
    nav_projects: 'Projects',
    nav_approach: 'Approach',
    nav_contact: 'Contact',
    nav_cta: 'Deployment missions',

    // ── Hero ────────────────────────────────────────────────
    hero_label: 'Deploy · Integrate · Scale',
    hero_h1_1: 'I ship AI',
    hero_h1_2: 'where others',
    hero_h1_3: 'only demo.',
    hero_sub: 'From LLM integration to voice AI at scale — I deploy production-ready AI systems in the field, not proofs of concept.',
    hero_terms_location: 'Paris, France — remote or on site',
    hero_terms_rate: '1 000 €/day',
    hero_terms_availability: 'Available for freelance missions',
    hero_cta_work: 'See my deployments',
    hero_cta_contact: 'Start a mission',
    hero_trusted: 'Deployed for',

    // ── Projects ────────────────────────────────────────────
    projects_label: '01 / Field Deployments',
    projects_h2_1: 'Built, deployed,',
    projects_h2_2: 'and running at scale.',
    projects_sub: 'Not demos, not POCs — production AI systems handling real traffic, real users, real failure modes.',
    tab_all: 'All',
    tab_products: 'Products',
    tab_digital: 'Digital',
    details: 'Details',
    less: 'Less',
    the_problem: 'The Problem',
    what_it_solves: 'What It Solves',
    view_case_study: 'View case study',
    open_product: 'Open product',
    open_site: 'Open site ↗',
    loading: 'Loading…',
    case_study: 'Case study',

    // ── About ───────────────────────────────────────────────
    about_label: '02 / About',
    about_available: 'Available',
    about_h2: "I don't build demos. I deploy AI systems that run under real load.",
    about_p1: "7+ years deploying production AI — voice agents at talkr.ai, computer vision pipelines, LLM APIs — across systems that handle millions of requests daily.",
    about_p2: 'Forward deployment means being the engineer who actually makes it work in the field. Not a POC specialist — the one on the ground when it hits production.',
    about_p3: 'I know what breaks under real traffic, how latency compounds at scale, and how to architect AI systems that stay reliable when the demo ends.',
    about_process: 'How I operate',
    timelineItems: [
      {
        label: 'AI Integration',
        tag: 'LLM · Voice · Vision',
        stack: 'OpenAI · Anthropic · Whisper · ElevenLabs · MCP',
        detail: 'I wire LLMs, voice models, and vision pipelines into real products — not sandboxed experiments. From prompt engineering to production API design.',
      },
      {
        label: 'Systems Design',
        tag: 'Architecture',
        stack: 'Latency · Reliability · Throughput · Edge',
        detail: 'AI systems fail in production for different reasons than in dev. I design for the failure modes that matter: latency spikes, token budget, model degradation.',
      },
      {
        label: 'Voice & Agents',
        tag: 'Real-time AI',
        stack: 'talkr.ai · WebRTC · Streaming · Agent loops',
        detail: '7 years building real-time voice AI. Sub-200ms end-to-end latency, multi-language, production-grade — not a weekend Twilio demo.',
      },
      {
        label: 'Scale & Ops',
        tag: 'Infrastructure',
        stack: 'CF Workers · PHP · Python · 5M req/day',
        detail: "I've run systems at scale — yomimanga at 5M requests/day, talkr.ai across dozens of markets. I know what edge deployment actually costs.",
      },
      {
        label: 'Client Deployment',
        tag: 'Field work',
        stack: 'Integration · Onboarding · Support · Iteration',
        detail: 'Forward deployment is a customer-facing role. I translate business requirements into working AI systems, then stay to make sure they stay working.',
      },
    ],

    // ── Approach ────────────────────────────────────────────
    approach_label: '04 / Approach',
    approach_h2: 'How I deploy — and why it ships.',
    approach_sub: "Most AI projects stall between demo and production. I close that gap — because I've been on the ground when it matters.",
    pillars: [
      {
        number: '01',
        title: 'Understand the deployment context',
        description:
          "Before any integration, I map the constraints: latency budget, data sensitivity, existing stack, failure tolerance. The right architecture starts with the right questions about the environment.",
      },
      {
        number: '02',
        title: 'Architect for production, not the demo',
        description:
          "A demo is a controlled lie. Production has unpredictable load, edge cases, cost ceilings. I design AI systems that degrade gracefully and recover fast — not ones that impress in a slide.",
      },
      {
        number: '03',
        title: 'Deploy fast, iterate on real signal',
        description:
          "The fastest path to a working system is shipping to real users early. I deploy v1 in days, then instrument everything — latency, fallback rates, token usage — and iterate on what actually breaks.",
      },
      {
        number: '04',
        title: 'Own it until it runs on its own',
        description:
          "Forward deployment doesn't end at go-live. I stay until the system is observable, the team is autonomous, and the failure modes are documented. I don't disappear after the handoff.",
      },
    ],

    // ── Contact ─────────────────────────────────────────────
    // ── Writing ─────────────────────────────────────────────
    writing_label: '03 / Writing',
    writing_h2_1: 'I write down what shipping actually taught me.',
    writing_h2_2: 'In plain words.',
    writing_sub:
      'Field notes from production systems — voice agents, LLM pipelines, scaling decisions and the ones I got wrong. Written for whoever has to make the call, not only for engineers.',
    writing_read: 'read',
    writing_read_article: 'Read article',
    writing_all: 'All writing',

    contact_label: '06 / Contact',
    contact_h2_1: "Let's deploy something",
    contact_h2_2: 'that actually works.',
    contact_sub:
      'A production AI integration, a voice agent, a system that needs to handle real scale — I work on deployment missions where the stakes are real. No forms: just a direct email.',

    // ── Footer ──────────────────────────────────────────────
    footer_tagline: 'Not demos. AI that runs in production.',
    footer_built: 'Built with React · Three.js · Framer Motion',
    footer_top: '↑ Top',
    footer_rights: 'All rights reserved',
  },

  fr: {
    // ── Navbar ──────────────────────────────────────────────
    nav_about: 'À propos',
    nav_projects: 'Projets',
    nav_approach: 'Méthode',
    nav_contact: 'Contact',
    nav_cta: 'Missions de déploiement',

    // ── Hero ────────────────────────────────────────────────
    hero_label: 'Déployer · Intégrer · Scaler',
    hero_h1_1: "Je déploie l'IA",
    hero_h1_2: 'là où les autres',
    hero_h1_3: 'font des démos.',
    hero_sub: "De l'intégration LLM aux agents vocaux à l'échelle — je déploie des systèmes IA en production, pas des preuves de concept.",
    hero_terms_location: 'Paris, France — à distance ou sur site',
    hero_terms_rate: '1 000 €/jour',
    hero_terms_availability: 'Disponible en mission freelance',
    hero_cta_work: 'Voir mes déploiements',
    hero_cta_contact: 'Lancer une mission',
    hero_trusted: 'Déployé pour',

    // ── Projects ────────────────────────────────────────────
    projects_label: '01 / Déploiements terrain',
    projects_h2_1: 'Conçus, déployés,',
    projects_h2_2: "et en production à l'échelle.",
    projects_sub: "Pas des démos, pas des POCs — des systèmes IA en production qui encaissent le trafic réel, les vrais utilisateurs, les vrais modes de défaillance.",
    tab_all: 'Tout',
    tab_products: 'Produits',
    tab_digital: 'Digital',
    details: 'Détails',
    less: 'Réduire',
    the_problem: 'Le problème',
    what_it_solves: 'La solution',
    view_case_study: "Voir l'étude de cas",
    open_product: 'Ouvrir le produit',
    open_site: 'Voir le site ↗',
    loading: 'Chargement…',
    case_study: 'Étude de cas',

    // ── About ───────────────────────────────────────────────
    about_label: '02 / À propos',
    about_available: 'Disponible',
    about_h2: "Je ne construis pas des démos. Je déploie des systèmes IA qui tiennent sous charge réelle.",
    about_p1: "7 ans à déployer de l'IA en production — agents vocaux chez talkr.ai, pipelines de vision par ordinateur, APIs LLM — sur des systèmes traitant des millions de requêtes par jour.",
    about_p2: "Le déploiement avancé, c'est être l'ingénieur qui fait vraiment fonctionner les choses sur le terrain. Pas un spécialiste du POC — celui qu'on appelle quand ça part en production.",
    about_p3: "Je sais ce qui casse sous le vrai trafic, comment la latence s'amplifie à l'échelle, et comment architecturer des systèmes IA qui restent fiables quand la démo est terminée.",
    about_process: "Comment j'opère",
    timelineItems: [
      {
        label: 'Intégration IA',
        tag: 'LLM · Voix · Vision',
        stack: 'OpenAI · Anthropic · Whisper · ElevenLabs · MCP',
        detail: "Je connecte LLMs, modèles vocaux et pipelines de vision à de vrais produits — pas des sandboxes. Du prompt engineering au design d'API de production.",
      },
      {
        label: 'Architecture Systèmes',
        tag: 'Architecture',
        stack: 'Latence · Fiabilité · Débit · Edge',
        detail: "Les systèmes IA échouent en production pour des raisons différentes qu'en dev. Je conçois pour les modes de défaillance qui comptent : pics de latence, budget tokens, dégradation modèle.",
      },
      {
        label: 'Voix & Agents',
        tag: 'IA temps réel',
        stack: "talkr.ai · WebRTC · Streaming · Boucles d'agents",
        detail: "7 ans à construire de la voix IA en temps réel. Latence end-to-end < 200ms, multilingue, grade production — pas une démo Twilio du week-end.",
      },
      {
        label: 'Scale & Ops',
        tag: 'Infrastructure',
        stack: 'CF Workers · PHP · Python · 5M req/jour',
        detail: "J'ai opéré des systèmes à l'échelle — yomimanga à 5M requêtes/jour, talkr.ai sur des dizaines de marchés. Je sais ce que coûte vraiment le déploiement edge.",
      },
      {
        label: 'Déploiement Client',
        tag: 'Terrain',
        stack: 'Intégration · Onboarding · Support · Itération',
        detail: "Le déploiement avancé est un rôle client. Je traduis les besoins métier en systèmes IA fonctionnels, puis reste pour m'assurer qu'ils le demeurent.",
      },
    ],

    // ── Approach ────────────────────────────────────────────
    approach_label: '04 / Méthode',
    approach_h2: 'Comment je déploie — et pourquoi ça passe en prod.',
    approach_sub: "La plupart des projets IA calent entre la démo et la production. Je ferme cet écart — parce que j'ai été sur le terrain quand ça comptait.",
    pillars: [
      {
        number: '01',
        title: 'Comprendre le contexte de déploiement',
        description:
          "Avant toute intégration, je cartographie les contraintes : budget de latence, sensibilité des données, stack existant, tolérance aux pannes. La bonne architecture commence par les bonnes questions sur l'environnement.",
      },
      {
        number: '02',
        title: 'Architecturer pour la production, pas la démo',
        description:
          "Une démo est un mensonge contrôlé. La production a une charge imprévisible, des cas limites, des plafonds de coût. Je conçois des systèmes IA qui dégradent proprement et récupèrent vite.",
      },
      {
        number: '03',
        title: 'Déployer vite, itérer sur le vrai signal',
        description:
          "Le chemin le plus rapide vers un système fonctionnel, c'est shipper v1 aux vrais utilisateurs tôt. Je déploie en quelques jours, instrumente tout — latence, taux de fallback, usage tokens — et itère sur ce qui casse vraiment.",
      },
      {
        number: '04',
        title: "Rester jusqu'à ce que ça tourne seul",
        description:
          "Le déploiement avancé ne s'arrête pas au go-live. Je reste jusqu'à ce que le système soit observable, l'équipe autonome, et les modes de défaillance documentés. Je ne disparais pas après le handoff.",
      },
    ],

    // ── Contact ─────────────────────────────────────────────
    // ── Écrits ──────────────────────────────────────────────
    writing_label: '03 / Écrits',
    writing_h2_1: 'J’écris ce que la production m’a appris.',
    writing_h2_2: 'En français simple.',
    writing_sub:
      'Des notes de terrain sur des systèmes en production — agents vocaux, pipelines LLM, décisions d’échelle et celles que j’ai ratées. Écrites pour celui qui doit trancher, pas seulement pour des ingénieurs.',
    writing_read: 'de lecture',
    writing_read_article: 'Lire l’article',
    writing_all: 'Tous les écrits',

    contact_label: '06 / Contact',
    contact_h2_1: 'Déployons quelque chose',
    contact_h2_2: 'qui fonctionne vraiment.',
    contact_sub:
      "Une intégration IA en production, un agent vocal, un système qui doit tenir à l'échelle — je travaille sur des missions de déploiement où les enjeux sont réels. Pas de formulaire : juste un email direct.",

    // ── Footer ──────────────────────────────────────────────
    footer_tagline: "Pas des démos. De l'IA qui tourne en production.",
    footer_built: 'Construit avec React · Three.js · Framer Motion',
    footer_top: '↑ Haut',
    footer_rights: 'Tous droits réservés',
  },
}
