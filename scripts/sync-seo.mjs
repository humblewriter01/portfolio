import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

const configPath = path.join(rootDir, 'site.config.json');
const config = JSON.parse(fs.readFileSync(configPath, 'utf8'));

const siteUrl = config.siteUrl.replace(/\/+$/, '');
const { person } = config;

// 1. Generate public/robots.txt
const robotsContent = `User-agent: *
Allow: /

Sitemap: ${siteUrl}/sitemap.xml
`;
fs.writeFileSync(path.join(rootDir, 'public', 'robots.txt'), robotsContent, 'utf8');

// 2. Generate public/sitemap.xml
const sitemapContent = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${siteUrl}/</loc>
    <changefreq>monthly</changefreq>
    <priority>1.0</priority>
  </url>
</urlset>
`;
fs.writeFileSync(path.join(rootDir, 'public', 'sitemap.xml'), sitemapContent, 'utf8');

// 3. Sync canonical URL, Open Graph tags, Twitter Card tags, and JSON-LD in index.html
const indexPath = path.join(rootDir, 'index.html');
if (fs.existsSync(indexPath)) {
  let html = fs.readFileSync(indexPath, 'utf8');

  const replacements = [
    [/<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/, `<link rel="canonical" href="${siteUrl}/" />`],
    [/<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/, `<meta property="og:url" content="${siteUrl}/" />`],
    [/<meta\s+property="og:site_name"\s+content="[^"]*"\s*\/?>/, `<meta property="og:site_name" content="${config.siteName}" />`],
    [/<meta\s+property="og:image"\s+content="[^"]*"\s*\/?>/, `<meta property="og:image" content="${siteUrl}/og-image.png" />`],
    [/<meta\s+name="twitter:url"\s+content="[^"]*"\s*\/?>/, `<meta name="twitter:url" content="${siteUrl}/" />`],
    [/<meta\s+name="twitter:image"\s+content="[^"]*"\s*\/?>/, `<meta name="twitter:image" content="${siteUrl}/og-image.png" />`],
    [/<meta\s+name="twitter:site"\s+content="[^"]*"\s*\/?>/, `<meta name="twitter:site" content="${person.twitterHandle}" />`],
  ];

  for (const [pattern, replacement] of replacements) {
    if (pattern.test(html)) {
      html = html.replace(pattern, replacement);
    }
  }

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    '@id': `${siteUrl}/#person`,
    name: person.name,
    url: `${siteUrl}/`,
    image: `${siteUrl}/og-image.png`,
    jobTitle: person.headline,
    description:
      'Security-focused Full-Stack Software Engineer, Cybersecurity Specialist (CEH, Cisco CyberOps Associate), and founder of Hausa Cybertech.',
    email: `mailto:${person.email}`,
    telephone: person.phone,
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Kano',
      addressRegion: 'Kano State',
      addressCountry: 'NG',
    },
    worksFor: {
      '@type': 'Organization',
      name: person.companyName,
      url: person.companyUrl,
    },
    knowsLanguage: ['English', 'Hausa'],
    sameAs: [
      person.githubUrl,
      person.twitterUrl,
      person.companyUrl,
    ],
  };

  const jsonLdBlock = `<script type="application/ld+json" id="seo-json-ld">\n${JSON.stringify(jsonLd, null, 2)}\n    </script>`;
  if (/<script\s+type="application\/ld\+json"\s+id="seo-json-ld">[\s\S]*?<\/script>/.test(html)) {
    html = html.replace(
      /<script\s+type="application\/ld\+json"\s+id="seo-json-ld">[\s\S]*?<\/script>/,
      jsonLdBlock
    );
  }

  fs.writeFileSync(indexPath, html, 'utf8');
}

console.log(`[sync-seo] Synced SEO metadata, canonical URL, sitemap.xml, and robots.txt for ${siteUrl}`);
