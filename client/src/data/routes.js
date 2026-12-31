/**
 * Single authoritative public route manifest for Qypulse.
 * Reused by routing (App.jsx), navigation (Navbar/Footer/LegalLayout),
 * runtime head updates (seo.js), static prerendering (prerender-seo.mjs),
 * sitemap/robots generation, and automated validation (validate-seo.mjs).
 *
 * Notice:
 * - Legal pages remain accessible and excluded from indexing and the sitemap
 *   while awaiting legal review.
 * - `lastmod` reflects meaningful content edits only (never build timestamps).
 */
export const ROUTES = [
  {
    id: 'home',
    path: '/',
    template: 'HomePage',
    navLabel: 'Home',
    title: 'Qypulse | Algorithmic Trading Software — A Reverie Synaptic Pulse Company',
    description:
      'Qypulse, the daughter company of Reverie Synaptic Pulse (RSP), builds algorithmic trading software, custom MQL5 Expert Advisors, AI automation, and institutional systems.',
    primaryIntent: 'Brand discovery and overview of Qypulse',
    h1: 'Quantitative Intelligence Engineered for Institutional Scale',
    indexable: true,
    includeInSitemap: true,
    published: true,
    hasLegalPlaceholders: false,
    lastmod: '2026-12-26',
    locale: 'en',
    ogType: 'website',
    breadcrumb: [{ name: 'Home', path: '/' }],
    aliases: ['#home'],
  },
  {
    id: 'algo-trading',
    path: '/algorithmic-trading-solutions',
    template: 'AlgoTradingPage',
    navLabel: 'Algo Trading',
    title: 'Qypulse | Algorithmic Trading Software — A Reverie Synaptic Pulse Company',
    description:
      'Qypulse, the daughter company of Reverie Synaptic Pulse (RSP), builds algorithmic trading software, custom MQL5 Expert Advisors, AI automation, and institutional systems.',
    primaryIntent: 'Algorithmic trading solutions',
    h1: 'MT5 Expert Advisors & Algo Trading Systems',
    indexable: true,
    includeInSitemap: true,
    published: true,
    hasLegalPlaceholders: false,
    lastmod: '2026-12-26',
    locale: 'en',
    ogType: 'website',
    breadcrumb: [
      { name: 'Home', path: '/' },
      { name: 'Algo Trading', path: '/algorithmic-trading-solutions' },
    ],
    aliases: ['#algo'],
  },
  {
    id: 'faq',
    path: '/faq',
    template: 'FaqPage',
    navLabel: 'FAQ',
    title: 'MT5 Development FAQs — Testing, Handover & Operation | Qypulse',
    description:
      'Direct technical answers about MetaTrader 5 Expert Advisors, MQL5, project briefs, backtesting vs. demo trials, VPS operation, MQ5/EX5 files, and safe enquiry practices.',
    primaryIntent: 'Answer buyer technical and operational questions before requesting a quote',
    h1: 'MT5 Development Frequently Asked Questions',
    indexable: true,
    includeInSitemap: true,
    published: true,
    hasLegalPlaceholders: false,
    lastmod: '2026-12-26',
    locale: 'en',
    ogType: 'website',
    breadcrumb: [
      { name: 'Home', path: '/' },
      { name: 'FAQ', path: '/faq' },
    ],
    aliases: [],
  },
  {
    id: 'contact',
    path: '/contact',
    template: 'ContactPage',
    navLabel: 'Contact',
    title: 'Qypulse | Algorithmic Trading Software — A Reverie Synaptic Pulse Company',
    description:
      'Qypulse, the daughter company of Reverie Synaptic Pulse (RSP), builds algorithmic trading software, custom MQL5 Expert Advisors, AI automation, and institutional systems.',
    primaryIntent: 'Contact and project inquiries',
    h1: 'Get in Touch',
    indexable: true,
    includeInSitemap: true,
    published: true,
    hasLegalPlaceholders: false,
    lastmod: '2026-12-26',
    locale: 'en',
    ogType: 'website',
    breadcrumb: [
      { name: 'Home', path: '/' },
      { name: 'Contact', path: '/contact' },
    ],
    aliases: ['#contact'],
  },
  {
    id: 'privacy-policy',
    path: '/privacy-policy',
    template: 'PrivacyPolicyPage',
    navLabel: 'Privacy Policy',
    title: 'Privacy Policy | Qypulse',
    description:
      'Draft privacy policy detailing contact information collected, Formspree enquiry processing, non-collection of brokerage credentials, and privacy contact details.',
    primaryIntent: 'Verify enquiry and data handling practices',
    h1: 'Privacy Policy',
    indexable: false,
    includeInSitemap: false,
    published: true,
    hasLegalPlaceholders: true,
    lastmod: '2026-12-26',
    locale: 'en',
    ogType: 'website',
    breadcrumb: [
      { name: 'Home', path: '/' },
      { name: 'Privacy Policy', path: '/privacy-policy' },
    ],
    aliases: ['#privacy'],
    legalCode: '01',
    legalRefId: 'QP-LEG-01',
  },
  {
    id: 'cookie-policy',
    path: '/cookie-policy',
    template: 'CookiePolicyPage',
    navLabel: 'Cookie Policy',
    title: 'Cookies and Browser Storage | Qypulse',
    description:
      'Draft cookie and browser storage policy covering local preferences, font CDNs, TradingView, and Gold API.',
    primaryIntent: 'Verify cookies, local storage, and third-party browser requests',
    h1: 'Cookie Policy',
    indexable: false,
    includeInSitemap: false,
    published: true,
    hasLegalPlaceholders: true,
    lastmod: '2026-12-26',
    locale: 'en',
    ogType: 'website',
    breadcrumb: [
      { name: 'Home', path: '/' },
      { name: 'Cookie Policy', path: '/cookie-policy' },
    ],
    aliases: [],
    legalCode: '02',
    legalRefId: 'QP-LEG-02',
  },
  {
    id: 'terms',
    path: '/terms-and-conditions',
    template: 'TermsPage',
    navLabel: 'Terms & Conditions',
    title: 'Terms and Conditions | Qypulse',
    description:
      'Draft website terms and conditions covering informational software scope, intellectual property, liability limitations, and governing law review.',
    primaryIntent: 'Verify website terms of use',
    h1: 'Terms & Conditions',
    indexable: false,
    includeInSitemap: false,
    published: true,
    hasLegalPlaceholders: true,
    lastmod: '2026-12-26',
    locale: 'en',
    ogType: 'website',
    breadcrumb: [
      { name: 'Home', path: '/' },
      { name: 'Terms & Conditions', path: '/terms-and-conditions' },
    ],
    aliases: ['/terms-of-service', '#terms'],
    legalCode: '03',
    legalRefId: 'QP-LEG-03',
  },
  {
    id: 'risk-disclosure',
    path: '/risk-disclosure',
    template: 'RiskDisclosurePage',
    navLabel: 'Risk Disclosure',
    title: 'Algorithmic Trading Software Risks | Qypulse',
    description:
      'Draft risk disclosure outlining market volatility, leverage, illustrative simulator assumptions, technical failure modes, and non-custodial software boundaries.',
    primaryIntent: 'Understand market and technical software risks',
    h1: 'Risk Disclosure',
    indexable: false,
    includeInSitemap: false,
    published: true,
    hasLegalPlaceholders: true,
    lastmod: '2026-12-26',
    locale: 'en',
    ogType: 'website',
    breadcrumb: [
      { name: 'Home', path: '/' },
      { name: 'Risk Disclosure', path: '/risk-disclosure' },
    ],
    aliases: ['#risk'],
    legalCode: '04',
    legalRefId: 'QP-LEG-04',
  },
  {
    id: 'trading-disclaimer',
    path: '/trading-disclaimer',
    template: 'TradingDisclaimerPage',
    navLabel: 'Trading Disclaimer',
    title: 'Trading Software Disclaimer | Qypulse',
    description:
      'Draft trading disclaimer clarifying software-only engineering purpose, absence of investment advice or performance guarantees, and non-custodial operation.',
    primaryIntent: 'Verify service boundaries and non-advisory disclaimer',
    h1: 'Trading Disclaimer',
    indexable: false,
    includeInSitemap: false,
    published: true,
    hasLegalPlaceholders: true,
    lastmod: '2026-12-26',
    locale: 'en',
    ogType: 'website',
    breadcrumb: [
      { name: 'Home', path: '/' },
      { name: 'Trading Disclaimer', path: '/trading-disclaimer' },
    ],
    aliases: [],
    legalCode: '05',
    legalRefId: 'QP-LEG-05',
  },
];

export const NOT_FOUND_ROUTE = {
  id: 'not-found',
  path: '/404',
  template: 'NotFoundPage',
  navLabel: 'Not Found',
  title: 'Page Not Found (404) | Qypulse',
  description: 'The requested page could not be found on Qypulse. Explore MT5 development, FAQs, legal disclosures, or contact.',
  h1: 'Page Not Found',
  indexable: false,
  includeInSitemap: false,
  published: true,
  locale: 'en',
  ogType: 'website',
};

export const REDIRECTS = [
  { from: '/terms-of-service', to: '/terms-and-conditions', status: 301 },
];

export const LEGACY_HASH_REDIRECTS = {
  '#home': '/',
  '#algo': '/algorithmic-trading-solutions',
  '#contact': '/contact',
  '#risk': '/risk-disclosure',
  '#privacy': '/privacy-policy',
  '#terms': '/terms-and-conditions',
};

export const LEGAL_ROUTES = ROUTES.filter((r) => r.legalCode);

export const PRIMARY_NAV_ROUTES = ROUTES.filter((r) =>
  ['/algorithmic-trading-solutions', '/faq', '/contact'].includes(r.path)
);

export function normalizePath(rawPath = '/') {
  const clean = (rawPath || '/').split('?')[0].split('#')[0].toLowerCase().replace(/\/+$/, '');
  return clean || '/';
}

export function getRouteByPath(rawPath = '/') {
  const p = normalizePath(rawPath);
  if (p === '/terms-of-service') {
    return ROUTES.find((r) => r.path === '/terms-and-conditions');
  }
  return ROUTES.find((r) => r.path === p) || null;
}
