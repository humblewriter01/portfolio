# Ameenu Jaafar (Humble-writer) — Personal Portfolio

Single-page personal portfolio website for **Ameenu Jaafar (Humble-writer)** — Full-Stack Software Developer | Cybersecurity & Blockchain Specialist.

## Features

- **Design & Theming**: Follows **System OS appearance by default** (`prefers-color-scheme`) with a zero-flash inline `<head>` initializer, a 3-state **Light / System / Dark** header switcher with live OS change tracking (`matchMedia`), high-contrast emerald & cyan styling across light and dark modes, self-hosted Geist Sans & Geist Mono fonts, and subtle scroll-reveal animations respecting `prefers-reduced-motion`.
- **Interactive Project Showcase**: Accessible visual carousel with prev/next arrows, dot indicators, quick-jump project tabs, keyboard navigation (`←`, `→`, `Home`, `End`), and mobile swipe support without hijacking vertical scrolling.
- **Project Cards & Media**: Framed browser mockup previews for all 5 featured projects, optimized WebP assets (`1200×675`) with explicit `width`/`height`, `alt` text, and lazy loading below the fold.
- **Contact & Profiles**: Direct email + clipboard copy button, WhatsApp (`+234 806 371 2192`), GitHub, X (`@ameenu_jaafar`), Facebook (`ameenu.jaafar.1`), and Hausa Cybertech links.

## Stack

- **HTML**: Semantic, accessible single-page layout (`index.html`)
- **Styling**: Tailwind CSS v4 (`src/styles.css`)
- **JavaScript**: Minimal vanilla JS (`src/main.js`)
- **SEO & Metadata**: Centralized in `site.config.json` and synced across `<link rel="canonical">`, Open Graph / X Card tags, JSON-LD `Person` schema (including `alternateName` and Facebook in `sameAs`), `public/robots.txt`, and `public/sitemap.xml` via `scripts/sync-seo.mjs`

## Local Development

```bash
npm install
npm run dev
```

## Production Build

```bash
npm run build
npm run preview
```

## Deployment (GitHub & Vercel)

- **GitHub Repository**: `humblewriter01/portfolio`
- **Vercel Project / Site**: `ameenujaafar` → `https://ameenujaafar.vercel.app`
- **Fallback Vercel Project / Site**: `humblewriter` → `https://humblewriter.vercel.app`

To switch canonical/OG URLs to the fallback domain if needed, update `siteUrl` and `vercelProjectName` in `site.config.json` and run `npm run build` (or `npm run sync:seo`).
