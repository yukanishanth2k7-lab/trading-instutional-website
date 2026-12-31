import { SITE_FACTS } from '../data/siteFacts';

const JSONLD_SCRIPT_ID = 'qypulse-jsonld';

/**
 * Resolves the active origin safely without inventing a production domain.
 * - Uses VITE_SITE_URL when explicitly provided (e.g. build/test/release config).
 * - Falls back to window.location.origin in the browser during local dev.
 */
export function resolveOrigin(explicitOrigin) {
  if (explicitOrigin) {
    return String(explicitOrigin).replace(/\/+$/, '');
  }
  const envOrigin =
    typeof import.meta !== 'undefined' && import.meta.env
      ? import.meta.env.VITE_SITE_URL
      : '';
  if (envOrigin) {
    return String(envOrigin).replace(/\/+$/, '');
  }
  if (typeof window !== 'undefined' && window.location?.origin) {
    return window.location.origin.replace(/\/+$/, '');
  }
  return '';
}

export function buildCanonicalUrl(routePath, origin) {
  const cleanOrigin = resolveOrigin(origin);
  if (!cleanOrigin) return '';
  return routePath === '/' ? `${cleanOrigin}/` : `${cleanOrigin}${routePath}`;
}

/**
 * Builds structured data strictly from verified public facts and visible page content.
 * - Omits parentOrganization / local branches / prices / ratings / reviews until verified.
 * - Emits FAQPage ONLY on /faq using the exact approved visible questions owned by /faq.
 */
export function buildJsonLd(route, origin, faqItems = null) {
  const baseOrigin = resolveOrigin(origin);
  if (!baseOrigin || !route || route.id === 'not-found') return null;

  const pageUrl = buildCanonicalUrl(route.path, baseOrigin);
  const orgId = `${baseOrigin}/#organization`;
  const websiteId = `${baseOrigin}/#website`;
  const webpageId = `${pageUrl}#webpage`;

  const graph = [];

  // Core Organization node (verified facts only; parent RSP noted in description, not invented legal incorporation)
  graph.push({
    '@type': 'Organization',
    '@id': orgId,
    name: SITE_FACTS.brandName,
    url: `${baseOrigin}/`,
    logo: {
      '@type': 'ImageObject',
      url: `${baseOrigin}${SITE_FACTS.logoPath}`,
    },
    email: SITE_FACTS.publicEmail,
    telephone: SITE_FACTS.publicPhoneE164,
    areaServed: {
      '@type': 'Country',
      name: SITE_FACTS.serviceAreaLabel,
    },
    contactPoint: [
      {
        '@type': 'ContactPoint',
        contactType: 'customer inquiries',
        email: SITE_FACTS.publicEmail,
        telephone: SITE_FACTS.publicPhoneE164,
        areaServed: 'IN',
        availableLanguage: ['en'],
      },
    ],
  });

  graph.push({
    '@type': 'WebSite',
    '@id': websiteId,
    name: SITE_FACTS.siteName,
    url: `${baseOrigin}/`,
    inLanguage: SITE_FACTS.htmlLang,
    publisher: { '@id': orgId },
  });

  const webPageNode = {
    '@type': route.id === 'contact' ? 'ContactPage' : 'WebPage',
    '@id': webpageId,
    url: pageUrl,
    name: route.title,
    description: route.description,
    inLanguage: SITE_FACTS.htmlLang,
    isPartOf: { '@id': websiteId },
    about: { '@id': orgId },
  };
  if (route.lastmod) {
    webPageNode.dateModified = route.lastmod;
  }
  graph.push(webPageNode);

  if (route.breadcrumb && route.breadcrumb.length > 1) {
    graph.push({
      '@type': 'BreadcrumbList',
      '@id': `${pageUrl}#breadcrumb`,
      itemListElement: route.breadcrumb.map((item, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        name: item.name,
        item: buildCanonicalUrl(item.path, baseOrigin),
      })),
    });
  }

  if (route.id === 'algo-trading') {
    graph.push({
      '@type': 'Service',
      '@id': `${pageUrl}#service`,
      name: 'Custom MetaTrader 5 (MT5) Expert Advisor Development',
      serviceType: 'Custom Algorithmic Trading Software Development (MQL5)',
      description: route.description,
      provider: { '@id': orgId },
      areaServed: {
        '@type': 'Country',
        name: SITE_FACTS.serviceAreaLabel,
      },
      url: pageUrl,
    });
  }

  if (route.id === 'faq') {
    const ownedFaqs = Array.isArray(faqItems) ? faqItems : [];
    if (ownedFaqs.length > 0) {
      graph.push({
        '@type': 'FAQPage',
        '@id': `${pageUrl}#faq`,
        mainEntity: ownedFaqs.map((faq) => ({
          '@type': 'Question',
          name: faq.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: faq.answer,
          },
        })),
      });
    }
  }

  return {
    '@context': 'https://schema.org',
    '@graph': graph,
  };
}

export function getHeadTagsSpec(route, origin, faqItems = null) {
  const baseOrigin = resolveOrigin(origin);
  const canonicalUrl = buildCanonicalUrl(route.path, baseOrigin);
  const robotsContent = route.indexable ? 'index, follow' : 'noindex, follow';
  const ogImageUrl = baseOrigin ? `${baseOrigin}${SITE_FACTS.ogImagePath}` : SITE_FACTS.ogImagePath;

  return {
    title: route.title,
    description: route.description,
    robots: robotsContent,
    canonical: route.id === 'not-found' ? '' : canonicalUrl,
    og: {
      title: route.title,
      description: route.description,
      type: route.ogType || 'website',
      url: route.id === 'not-found' ? '' : canonicalUrl,
      siteName: SITE_FACTS.siteName,
      locale: SITE_FACTS.locale,
      image: ogImageUrl,
      imageAlt: SITE_FACTS.ogImageAlt,
      imageType: SITE_FACTS.ogImageType,
      imageWidth: String(SITE_FACTS.ogImageWidth),
      imageHeight: String(SITE_FACTS.ogImageHeight),
    },
    twitter: {
      card: 'summary_large_image',
      title: route.title,
      description: route.description,
      image: ogImageUrl,
      imageAlt: SITE_FACTS.ogImageAlt,
    },
    jsonLd: buildJsonLd(route, baseOrigin, faqItems),
  };
}

export function escapeHtmlAttr(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

export function escapeJsonForScript(obj) {
  return JSON.stringify(obj).replace(/</g, '\\u003c');
}

let latestHeadSeq = 0;

function writeJsonLdElement(jsonLd) {
  const existingJsonLd = document.getElementById(JSONLD_SCRIPT_ID);
  if (jsonLd) {
    const scriptEl = existingJsonLd || document.createElement('script');
    scriptEl.id = JSONLD_SCRIPT_ID;
    scriptEl.type = 'application/ld+json';
    scriptEl.textContent = JSON.stringify(jsonLd);
    if (!existingJsonLd) {
      document.head.appendChild(scriptEl);
    }
  } else if (existingJsonLd) {
    existingJsonLd.remove();
  }
}

function upsertMeta(attrName, attrValue, content) {
  let el = document.head.querySelector(`meta[${attrName}="${attrValue}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attrName, attrValue);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

/**
 * Updates document <head> cleanly on client-side SPA navigation (single source of truth).
 */
export function applyRouteHead(route, origin) {
  if (typeof document === 'undefined' || !route) return;
  const seq = ++latestHeadSeq;
  const spec = getHeadTagsSpec(route, origin);

  document.title = spec.title;
  document.documentElement.lang = SITE_FACTS.htmlLang;

  upsertMeta('name', 'description', spec.description);
  upsertMeta('name', 'robots', spec.robots);

  let canonicalEl = document.head.querySelector('link[rel="canonical"]');
  if (spec.canonical) {
    if (!canonicalEl) {
      canonicalEl = document.createElement('link');
      canonicalEl.setAttribute('rel', 'canonical');
      document.head.appendChild(canonicalEl);
    }
    canonicalEl.setAttribute('href', spec.canonical);
  } else if (canonicalEl) {
    canonicalEl.remove();
  }

  upsertMeta('property', 'og:title', spec.og.title);
  upsertMeta('property', 'og:description', spec.og.description);
  upsertMeta('property', 'og:type', spec.og.type);
  if (spec.og.url) {
    upsertMeta('property', 'og:url', spec.og.url);
  } else {
    const ogUrl = document.head.querySelector('meta[property="og:url"]');
    if (ogUrl) ogUrl.remove();
  }
  upsertMeta('property', 'og:site_name', spec.og.siteName);
  upsertMeta('property', 'og:locale', spec.og.locale);
  upsertMeta('property', 'og:image', spec.og.image);
  upsertMeta('property', 'og:image:alt', spec.og.imageAlt);
  upsertMeta('property', 'og:image:type', spec.og.imageType);
  upsertMeta('property', 'og:image:width', spec.og.imageWidth);
  upsertMeta('property', 'og:image:height', spec.og.imageHeight);

  upsertMeta('name', 'twitter:card', spec.twitter.card);
  upsertMeta('name', 'twitter:title', spec.twitter.title);
  upsertMeta('name', 'twitter:description', spec.twitter.description);
  upsertMeta('name', 'twitter:image', spec.twitter.image);
  upsertMeta('name', 'twitter:image:alt', spec.twitter.imageAlt);

  if (route.id === 'faq') {
    import('../data/faqData')
      .then(({ getFaqsOwnedBy }) => {
        if (seq !== latestHeadSeq) return;
        writeJsonLdElement(buildJsonLd(route, origin, getFaqsOwnedBy('/faq')));
      })
      .catch(() => {});
    return;
  }

  writeJsonLdElement(spec.jsonLd);
}
