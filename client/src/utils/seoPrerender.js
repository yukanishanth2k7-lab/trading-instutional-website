import { getFaqsOwnedBy } from '../data/faqData';
import { getHeadTagsSpec, escapeHtmlAttr, escapeJsonForScript } from './seo';

const JSONLD_SCRIPT_ID = 'qypulse-jsonld';

/**
 * Renders HTML head metadata string for build-time static prerendering.
 * Kept separate from `seo.js` so `faqData.js` does not bloat the root client bundle.
 */
export function renderHeadTagsHtml(route, origin) {
  const faqItems = route?.id === 'faq' ? getFaqsOwnedBy('/faq') : null;
  const spec = getHeadTagsSpec(route, origin, faqItems);
  const lines = [
    `<title>${escapeHtmlAttr(spec.title)}</title>`,
    `<meta name="description" content="${escapeHtmlAttr(spec.description)}" />`,
    `<meta name="robots" content="${escapeHtmlAttr(spec.robots)}" />`,
  ];

  if (spec.canonical) {
    lines.push(`<link rel="canonical" href="${escapeHtmlAttr(spec.canonical)}" />`);
  }

  lines.push(`<meta property="og:title" content="${escapeHtmlAttr(spec.og.title)}" />`);
  lines.push(`<meta property="og:description" content="${escapeHtmlAttr(spec.og.description)}" />`);
  lines.push(`<meta property="og:type" content="${escapeHtmlAttr(spec.og.type)}" />`);
  if (spec.og.url) {
    lines.push(`<meta property="og:url" content="${escapeHtmlAttr(spec.og.url)}" />`);
  }
  lines.push(`<meta property="og:site_name" content="${escapeHtmlAttr(spec.og.siteName)}" />`);
  lines.push(`<meta property="og:locale" content="${escapeHtmlAttr(spec.og.locale)}" />`);
  lines.push(`<meta property="og:image" content="${escapeHtmlAttr(spec.og.image)}" />`);
  lines.push(`<meta property="og:image:alt" content="${escapeHtmlAttr(spec.og.imageAlt)}" />`);
  lines.push(`<meta property="og:image:type" content="${escapeHtmlAttr(spec.og.imageType)}" />`);
  lines.push(`<meta property="og:image:width" content="${escapeHtmlAttr(spec.og.imageWidth)}" />`);
  lines.push(`<meta property="og:image:height" content="${escapeHtmlAttr(spec.og.imageHeight)}" />`);

  lines.push(`<meta name="twitter:card" content="${escapeHtmlAttr(spec.twitter.card)}" />`);
  lines.push(`<meta name="twitter:title" content="${escapeHtmlAttr(spec.twitter.title)}" />`);
  lines.push(`<meta name="twitter:description" content="${escapeHtmlAttr(spec.twitter.description)}" />`);
  lines.push(`<meta name="twitter:image" content="${escapeHtmlAttr(spec.twitter.image)}" />`);
  lines.push(`<meta name="twitter:image:alt" content="${escapeHtmlAttr(spec.twitter.imageAlt)}" />`);

  if (spec.jsonLd) {
    lines.push(
      `<script id="${JSONLD_SCRIPT_ID}" type="application/ld+json">${escapeJsonForScript(spec.jsonLd)}</script>`
    );
  }

  return lines.join('\n    ');
}
