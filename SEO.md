# SEO & Vercel Deployment Guide — Alaminnna · IELTS Speaking Studio

## 1. Environment Variables
Set these in Vercel Project Settings → Environment Variables (or local `.env`):
- `VITE_SITE_URL` (and/or `NEXT_PUBLIC_SITE_URL`): Canonical production origin without trailing slash, e.g. `https://speaking-with-alaminnna.vercel.app`
- `VITE_GSC_VERIFICATION`: Optional Google Search Console verification token (rendered automatically in `<meta name="google-site-verification">`).

## 2. Automated Build Pipeline (`npm run build`)
1. `vite build` bundles the Vite + React 19 SPA and builds the Workbox PWA service worker (`dist/sw.js`).
2. `tsx scripts/generate-seo.ts` reads the validated speaking & vocabulary JSON datasets and emits:
   - `dist/sitemap.xml` & `public/sitemap.xml` (automatically chunked at 5,000 URLs if catalog expands).
   - `dist/robots.txt` & `public/robots.txt` (allows indexable routes, blocks `/api`, `/progress`, `/offline`).
   - `dist/og/*.svg` and `public/og-default.png` (1200×630 branded OpenGraph card).
   - Static pre-rendered `dist/<route>/index.html` files for every hub, topic, vocabulary deck, About FAQ, and individual question route (~1,288 static HTML pages), embedding route-specific `<title>` (`<= 60` chars), `<meta name="description">` (`<= 160` chars), `<link rel="canonical">`, `hreflang` (`en`, `bn-BD`), OpenGraph/Twitter tags, XSS-safe JSON-LD (`WebSite`, `WebApplication`, `Person`, `BreadcrumbList`, `FAQPage`, `LearningResource`), and semantic `#root` fallback HTML for search crawlers before client hydration.

## 3. Vercel Routing & Headers (`vercel.json`)
- `/assets/*` and static icons carry `Cache-Control: public, max-age=31536000, immutable`.
- `/sw.js`, `/workbox-*.js`, `/manifest.webmanifest` serve with `max-age=0, must-revalidate`.
- Security headers set `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, and `Permissions-Policy: microphone=(self)`.
- Rewrites route `/sitemap.xml` and `/robots.txt` directly, then let Vercel serve static pre-rendered `dist/<route>/index.html` cleanly before SPA fallback.

## 4. Google Search Console & Rich Results Verification
1. Open Google Search Console → Add URL-prefix property (`https://speaking-with-alaminnna.vercel.app/`).
2. Submit `/sitemap.xml` under **Sitemaps**.
3. Run URL Inspection on `/` and `/about` and test structured data in [Rich Results Test](https://search.google.com/test/rich-results) to verify `FAQPage`, `WebSite`, `Person`, `LearningResource`, and `BreadcrumbList` pass with zero errors.
4. Check WhatsApp / LinkedIn / X link previews via OpenGraph debugger against `/og-default.png` (1200×630).
