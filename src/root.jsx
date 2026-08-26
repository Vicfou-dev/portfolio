import { Links, Meta, Outlet, Scripts, ScrollRestoration } from 'react-router'
import './index.css'

export const links = () => [
  { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' },
  { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
  { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossOrigin: 'anonymous' },
  { rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600&display=swap' },
  { rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500&display=swap' },
  { rel: 'apple-touch-icon', href: '/pwa-icon.svg' },
  { rel: 'canonical', href: 'https://victor-morel.com/' },
]

export const meta = () => [
  { charset: 'utf-8' },
  { name: 'viewport', content: 'width=device-width, initial-scale=1.0' },
  // Default SEO — overridden per route
  { title: 'Victor Morel — Forward Deployer Engineer | AI Systems at Scale' },
  { name: 'description', content: 'I deploy production-ready AI systems in the field — voice agents at talkr.ai, LLM pipelines, computer vision at scale. Not POCs. Not demos. Systems that run.' },
  { name: 'author', content: 'Victor Morel' },
  { name: 'robots', content: 'index, follow' },
  { name: 'theme-color', content: '#080808' },
  // OG defaults
  { property: 'og:type', content: 'website' },
  { property: 'og:site_name', content: 'Victor Morel — Forward Deployer Engineer' },
  { property: 'og:title', content: 'Victor Morel — Forward Deployer Engineer | AI Systems at Scale' },
  { property: 'og:description', content: 'I deploy production AI in the field — voice agents, LLM pipelines, vision systems at 5M req/day. talkr.ai, yomimanga, manju.' },
  { property: 'og:image', content: 'https://victor-morel.com/og-image.jpg' },
  { property: 'og:image:width', content: '1200' },
  { property: 'og:image:height', content: '630' },
  { property: 'og:url', content: 'https://victor-morel.com/' },
  // Twitter
  { name: 'twitter:card', content: 'summary_large_image' },
  { name: 'twitter:title', content: 'Victor Morel — Forward Deployer Engineer | AI Systems at Scale' },
  { name: 'twitter:description', content: 'I deploy production AI in the field — voice agents, LLM pipelines, vision systems at 5M req/day.' },
  { name: 'twitter:image', content: 'https://victor-morel.com/og-image.jpg' },
]

const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: 'Victor Morel',
  url: 'https://victor-morel.com',
  jobTitle: 'Forward Deployer Engineer',
  description: 'Forward Deployer Engineer specializing in production AI systems — voice agents, LLM pipelines, computer vision at scale. Built talkr.ai, yomimanga (5M req/day), manju.',
  knowsAbout: ['AI Deployment', 'LLM Integration', 'Voice AI', 'Computer Vision', 'Prompt Engineering', 'Edge Infrastructure', 'MCP & AI Agents', 'React', 'PHP', 'Python'],
  sameAs: [
    'https://github.com/Vicfou-dev',
    'https://www.linkedin.com/in/victor-morel-pro',
    'https://www.malt.fr/profile/victormorel1',
  ],
}

export default function Root() {
  return (
    <html lang="en">
      <head>
        <Meta />
        <Links />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body>
        <Outlet />
        <ScrollRestoration />
        <Scripts />
        {/* UAE Lead chat widget */}
        <script
          src="https://uaelead.com/widget/chat.js"
          data-api-key="sk-a5827842e4e14981910eeecaefce72d5"
          data-source-key="victor-morel"
          data-accent-color="#6EE7F7"
          data-locale="en"
          data-tooltip="Tell me about your project"
          async
        />
      </body>
    </html>
  )
}
