import { useEffect } from 'react';
import {
  formatSeoTitle,
  getGscVerificationToken,
  getSiteUrl,
  safeJsonLdStringify,
  truncateMetaDesc,
} from '../../lib/seo';

interface SeoHeadProps {
  title?: string;
  description: string;
  path: string;
  noindex?: boolean;
  ogType?: 'website' | 'article';
  ogImage?: string;
  jsonLd?: Record<string, unknown>[];
}

function upsertMeta(attrName: 'name' | 'property', key: string, content: string): void {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attrName}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attrName, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertLink(rel: string, href: string, hreflang?: string): void {
  const selector = hreflang
    ? `link[rel="${rel}"][hreflang="${hreflang}"]`
    : `link[rel="${rel}"]:not([hreflang])`;
  let el = document.head.querySelector<HTMLLinkElement>(selector);
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', rel);
    if (hreflang) el.setAttribute('hreflang', hreflang);
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
}

export function SeoHead({
  title,
  description,
  path,
  noindex = false,
  ogType = 'website',
  ogImage = '/og-default.png',
  jsonLd,
}: SeoHeadProps) {
  useEffect(() => {
    const siteUrl = getSiteUrl();
    const cleanPath = path.startsWith('/') ? path : `/${path}`;
    const canonicalUrl = `${siteUrl}${cleanPath === '/' ? '' : cleanPath}` || siteUrl;
    const fullTitle = formatSeoTitle(title);
    const fullDesc = truncateMetaDesc(description);
    const fullOgImage = ogImage.startsWith('http') ? ogImage : `${siteUrl}${ogImage}`;

    document.title = fullTitle;

    upsertMeta('name', 'description', fullDesc);
    upsertMeta('name', 'robots', noindex ? 'noindex, follow' : 'index, follow');

    upsertMeta('property', 'og:type', ogType);
    upsertMeta('property', 'og:site_name', 'Alaminnna · IELTS Speaking Studio');
    upsertMeta('property', 'og:title', fullTitle);
    upsertMeta('property', 'og:description', fullDesc);
    upsertMeta('property', 'og:url', canonicalUrl);
    upsertMeta('property', 'og:image', fullOgImage);
    upsertMeta('property', 'og:image:width', '1200');
    upsertMeta('property', 'og:image:height', '630');

    upsertMeta('name', 'twitter:card', 'summary_large_image');
    upsertMeta('name', 'twitter:title', fullTitle);
    upsertMeta('name', 'twitter:description', fullDesc);
    upsertMeta('name', 'twitter:image', fullOgImage);

    upsertLink('canonical', canonicalUrl);
    upsertLink('alternate', canonicalUrl, 'en');
    upsertLink('alternate', canonicalUrl, 'bn-BD');
    upsertLink('alternate', canonicalUrl, 'x-default');

    const gsc = getGscVerificationToken();
    if (gsc) {
      upsertMeta('name', 'google-site-verification', gsc);
    }

    // Manage route-scoped JSON-LD cleanly in <head>
    document.head.querySelectorAll('script[data-studio-jsonld="true"]').forEach((node) => node.remove());
    if (jsonLd && jsonLd.length > 0) {
      jsonLd.forEach((entry) => {
        const s = document.createElement('script');
        s.type = 'application/ld+json';
        s.setAttribute('data-studio-jsonld', 'true');
        s.textContent = safeJsonLdStringify(entry);
        document.head.appendChild(s);
      });
    }
  }, [title, description, path, noindex, ogType, ogImage, jsonLd]);

  return null;
}
