/**
 * Single public facts record for Qypulse.
 * Contains ONLY facts directly observed in the repository or verified technically.
 * Unconfirmed entity names, addresses, hours, registrations, prices, and domains
 * are intentionally omitted here and tracked in docs/seo-handoff/04-claim-and-faq-register.md.
 */
export const SITE_FACTS = {
  brandName: 'Qypulse',
  siteName: 'Qypulse',
  tagline: 'Algorithmic Trading Software',
  parentName: 'Reverie Synaptic Pulse',
  parentShortName: 'RSP',
  parentRelationshipLabel: 'A daughter company of Reverie Synaptic Pulse (RSP)',
  parentRelationshipInline: 'a daughter company of Reverie Synaptic Pulse (RSP)',
  locale: 'en_IN',
  htmlLang: 'en',
  serviceAreaLabel: 'India',
  publicEmail: 'admin@reveriesynapticpulse.com',
  publicPhoneDisplay: '+91 93637 05613',
  publicPhoneE164: '+919363705613',
  whatsappUrl:
    "https://wa.me/919363705613?text=Hi%20Qypulse%2C%20I'm%20interested%20in%20custom%20MT5%20Expert%20Advisor%20development",
  whatsappBaseUrl: 'https://wa.me/919363705613',
  formProcessorName: 'Formspree',
  formspreeEndpoint: 'https://formspree.io/f/xjyrjwvd',
  // Social profiles observed in the codebase belong to parent brand Reverie Synaptic Pulse (RSP)
  // and are intentionally NOT emitted as Qypulse's own sameAs until ownership is confirmed.
  rspSocialProfiles: {
    linkedin: 'https://www.linkedin.com/company/reverie-synaptic-pulse/',
    x: 'https://x.com/ReverieP81720',
    instagram: 'https://www.instagram.com/reverie_synaptic_pulse',
  },
  // Verified developer profile observed in ContactPage.jsx — attributed clearly as GitHub link
  githubUrl: 'https://github.com/asj07',
  logoPath: '/qypulse-logo.png',
  faviconPath: '/qypulse-favicon.png',
  ogImagePath: '/og-qypulse.png',
  ogImageWidth: 1200,
  ogImageHeight: 630,
  ogImageType: 'image/png',
  ogImageAlt: 'Qypulse — Custom MT5 Expert Advisor and Algorithmic Trading Software',
  chartFeed: {
    chartSymbol: 'FX_IDC:XAUUSD',
    symbolLabel: 'XAU/USD',
    priceEndpoint: 'https://api.gold-api.com/price/XAU',
    disclosure:
      'TradingView provides the XAU/USD chart. The separate gold price quote comes from Gold API and may differ from the chart.',
  },
};
