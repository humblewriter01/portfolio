# Ameenu Jaafar — Personal Portfolio

Single-page personal portfolio website for **Ameenu Jaafar** — Full-Stack Software Developer | Cybersecurity & Blockchain Specialist.

## Stack

- **HTML**: Semantic, accessible single-page layout (`index.html`)
- **Styling**: Tailwind CSS v4 with dark mode default, optional light/dark theme toggle, and self-hosted Geist Sans & Geist Mono typography
- **JavaScript**: Minimal vanilla JS (`src/main.js`) for theme persistence, mobile navigation, active section tracking, project filtering, and copy-email feedback
- **SEO & Metadata**: Centralized in `site.config.json` and synced across `<link rel="canonical">`, Open Graph / X Card tags, JSON-LD `Person` schema, `public/robots.txt`, and `public/sitemap.xml` via `scripts/sync-seo.mjs`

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
- **Primary Vercel Project / Site**: `ameenujaafar` → `https://ameenujaafar.vercel.app`
- **Fallback Vercel Project / Site**: `humblewriter` → `https://humblewriter.vercel.app`

### Updating Canonical / Open Graph URLs for Fallback

If `ameenujaafar` is unavailable on Vercel, update `siteUrl` and `vercelProjectName` in `site.config.json`:

```json
{
  "siteUrl": "https://humblewriter.vercel.app",
  "vercelProjectName": "humblewriter"
}
```

Then rebuild with `npm run build` (or run `npm run sync:seo`) to update `index.html`, `public/sitemap.xml`, and `public/robots.txt` automatically.
