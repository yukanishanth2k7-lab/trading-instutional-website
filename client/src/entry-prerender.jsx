import React from 'react';
import { renderToString } from 'react-dom/server';
import App from './App.jsx';
import { ThemeProvider } from './context/ThemeContext.jsx';
import { getRouteByPath, NOT_FOUND_ROUTE } from './data/routes.js';
import { renderHeadTagsHtml } from './utils/seoPrerender.js';

import HomePage from './pages/HomePage.jsx';
import AlgoTradingPage from './pages/AlgoTradingPage.jsx';
import FaqPage from './pages/FaqPage.jsx';
import ContactPage from './pages/ContactPage.jsx';
import RiskDisclosurePage from './pages/RiskDisclosurePage.jsx';
import PrivacyPolicyPage from './pages/PrivacyPolicyPage.jsx';
import CookiePolicyPage from './pages/CookiePolicyPage.jsx';
import TermsPage from './pages/TermsPage.jsx';
import TradingDisclaimerPage from './pages/TradingDisclaimerPage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';

const STATIC_PAGE_COMPONENTS = {
  HomePage,
  AlgoTradingPage,
  FaqPage,
  ContactPage,
  RiskDisclosurePage,
  PrivacyPolicyPage,
  CookiePolicyPage,
  TermsPage,
  TradingDisclaimerPage,
  NotFoundPage,
};

/**
 * Build-time static HTML renderer.
 * Resolves all route components synchronously so raw HTML contains complete
 * H1, copy, FAQs, disclosures, links, and JSON-LD without Suspense fallbacks.
 */
export function renderRoute(routePath, origin) {
  const matched = getRouteByPath(routePath);
  const route = matched || NOT_FOUND_ROUTE;

  const html = renderToString(
    <React.StrictMode>
      <ThemeProvider>
        <App
          initialPath={routePath}
          origin={origin}
          isPrerender={true}
          pageComponents={STATIC_PAGE_COMPONENTS}
        />
      </ThemeProvider>
    </React.StrictMode>
  );

  const headHtml = renderHeadTagsHtml(route, origin);

  return {
    route,
    html,
    headHtml,
  };
}
