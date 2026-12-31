import { lazy } from 'react';

const importers = {
  HomePage: () => import('./HomePage'),
  AlgoTradingPage: () => import('./AlgoTradingPage'),
  FaqPage: () => import('./FaqPage'),
  ContactPage: () => import('./ContactPage'),
  RiskDisclosurePage: () => import('./RiskDisclosurePage'),
  PrivacyPolicyPage: () => import('./PrivacyPolicyPage'),
  CookiePolicyPage: () => import('./CookiePolicyPage'),
  TermsPage: () => import('./TermsPage'),
  TradingDisclaimerPage: () => import('./TradingDisclaimerPage'),
  NotFoundPage: () => import('./NotFoundPage'),
};

const loadedModules = new Map();

export const LAZY_PAGE_COMPONENTS = {
  HomePage: lazy(importers.HomePage),
  AlgoTradingPage: lazy(importers.AlgoTradingPage),
  FaqPage: lazy(importers.FaqPage),
  ContactPage: lazy(importers.ContactPage),
  RiskDisclosurePage: lazy(importers.RiskDisclosurePage),
  PrivacyPolicyPage: lazy(importers.PrivacyPolicyPage),
  CookiePolicyPage: lazy(importers.CookiePolicyPage),
  TermsPage: lazy(importers.TermsPage),
  TradingDisclaimerPage: lazy(importers.TradingDisclaimerPage),
  NotFoundPage: lazy(importers.NotFoundPage),
};

/**
 * Preloads the matching split route chunk prior to ReactDOM.hydrateRoot()
 * and caches its resolved component synchronously so hydration never suspends
 * or triggers React error #421.
 */
export async function preloadPageTemplate(template) {
  const loader = importers[template];
  if (!loader) return null;
  if (loadedModules.has(template)) return loadedModules.get(template);
  const mod = await loader();
  const comp = mod?.default || null;
  if (comp) loadedModules.set(template, comp);
  return comp;
}

export function getLoadedPageComponent(template) {
  return loadedModules.get(template) || null;
}
