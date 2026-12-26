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

- `src/routes.js` defines the home page, /blog, /blog/:slug and /case/yomimanga.
- `src/root.jsx` owns the document language, canonical URL, Open Graph, Twitter metadata and JSON-LD. The profile is Victor Morel, COO at PowerX in Paris.
- English is the default. The selector stores the choice in the first-party vm-lang cookie. Read it in the root loader to match server output on reload. Keep localized HTML private to avoid sharing preferences across visitors.
- The outlet context exposes lang, fr and choose. Blog posts stay in their original English, marked with lang="en". Their navigation and dates are localized. The case study has both languages.
- Only insert trusted, editorial HTML from `src/data/articles.js`. Add new article URLs to `public/sitemap.xml` and keep the original slugs. Article loaders return only the data needed on each page.

## Le vol de tête

The introductory flight leads directly to PowerX, followed by Talkr.ai, EDF, Naval Group, Mozilla, Genesys, the CES presentations, metrics, other projects and contact. Keep chapter IDs, navigation and rail links consistent in `src/routes/home.jsx`.

- `src/flight/useFlight.js` handles chapter visibility, scrolling and the lazy import of Three.js. Text and navigation must remain available independently of WebGL.
- `src/flight/scene.js` owns one camera, the folded geometry, shaders, flight paths and terrain. Camera poses use chapter IDs. Mobile limits resolution, frame rate and geometry. Reduced motion uses fixed frames.
- `src/index.css` defines the paper, ink and vermilion palette, local DM Sans faces and responsive flight layout. Reading pages use `src/reading.css`.
- `public/` contains the 1200 × 630 sharing image, icons, web manifest, still frames, fonts and license files. Retain the DM Sans and Three.js licenses.
- `maquette-coo/` is a standalone file preview with a classic bundled script. Keep it separate from the production imports and asset directory.
