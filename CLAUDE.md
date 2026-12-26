# Victor Morel

## Local development

Use Node 22.12+ or 24 and npm. Keep work on this site in the coo-site checkout. Run commands from its root.

- `npm ci` installs the locked dependencies.
- `npm run dev` starts React Router with Vite on port 5174.
- `npm run build` generates the browser assets in `build/client` and the SSR entry in `build/server`.
- `npm run preview` runs that build with Wrangler locally. Rebuild after changes.
- There is no configured test runner. Check the production preview at 390 and 1440 px in both languages, including navigation, direct links, reduced motion and the still image with WebGL disabled.

## Routes and rendering

React 18 and React Router 7 render the document on the server. Keep react-router and @react-router/dev versions aligned. The Worker in `workers/app.js` handles requests after Cloudflare Static Assets checks `build/client`. The SSR entry streams the document. The browser entry hydrates it.

- `src/routes.js` uses the optional static segment `fr?`. The home, /about, /blog, /case/yomimanga and /blog/:slug all support a /fr prefix. Unknown pages and missing posts must return HTTP 404 and noindex.
- `src/site.js` maps each URL to its language. The outlet exposes lang, fr and the unprefixed path. English is the default. Ignore old vm-lang cookies and browser language. Keep the language links usable without JavaScript.
- `src/root.jsx` emits the canonical URL, reciprocal en/fr/x-default links, RSS discovery, Open Graph and Twitter metadata. The share image is /og-coo.jpg. Keep /og-image.png for old links.
- `src/structured.js` defines the shared WebSite and one Person at https://victor-morel.com/#victor. Use that ID for ProfilePage.mainEntity and Article.author. Keep the profile, /about, /fr/about and public/llms.txt consistent. Victor Morel is COO at PowerX and co-founder and former CTO at Talkr.ai.
- Posts remain in English. The French reading interface links to French navigation and localizes dates. Both interfaces use the English post canonical. Do not advertise untranslated post bodies as French alternates.
- Only insert trusted editorial HTML from `src/data/articles.js`. Preserve existing slugs and publication dates. Use the optional updated field only for real substantive revisions.

## Discovery and verification

- `npm run build` first runs `scripts/discovery.mjs` to generate public/sitemap.xml and public/rss.xml. Edit the generator for new static routes. Update lastmod only for substantive changes, never from the build clock. Keep all canonical pages in the sitemap and original English posts in RSS.
- Verify the local production preview with JavaScript disabled, including opposite-language cookies. Check titles, descriptions, one h1 per document, JSON-LD, canonical and language links, RSS, sitemap, robots.txt, llms.txt and genuine 404 responses.
- The public 32-character hexadecimal .txt filename is the IndexNow ownership proof. Keep its content identical to its stem. `node scripts/indexnow.mjs` contacts the live host and submits the canonical URLs. Run only as an explicitly requested manual step after publication. Never invoke it from a build or preview.
- Preserve public/sw.js to retire the old cache. Check any crawler restrictions at the Cloudflare edge separately from public/robots.txt.

## Le vol de tête

The introductory flight leads directly to PowerX, followed by Talkr.ai, EDF, Naval Group, Mozilla, Genesys, the CES presentations, metrics, other projects and contact. Keep chapter IDs, navigation and rail links consistent in `src/routes/home.jsx`.

- `src/flight/useFlight.js` handles chapter visibility, scrolling and the lazy import of Three.js. Text and navigation must remain available independently of WebGL. Scene startup yields between texture and WebGL setup passes. Keep that asynchronous work outside the animation loop.
- `src/flight/scene.js` owns one camera, the folded geometry, shaders, flight paths and terrain. Camera poses use chapter IDs. Mobile limits resolution, frame rate and geometry. Reduced motion uses fixed frames.
- `src/index.css` defines the paper, ink and vermilion palette, local DM Sans faces and responsive flight layout. Reading pages use `src/reading.css`.
- `public/` contains the 1200 × 630 sharing image, icons, web manifest, still frames, fonts and license files. Retain the DM Sans and Three.js licenses.
- `maquette-coo/` is a standalone file preview with a classic bundled script. Keep it separate from the production imports and asset directory.
