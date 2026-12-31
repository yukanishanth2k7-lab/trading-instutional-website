import React, { useState, useEffect, useCallback, startTransition, Suspense } from 'react';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import WhatsAppButton from './components/WhatsAppButton';
import TradingLoadingScreen from './components/TradingLoadingScreen';
import { LAZY_PAGE_COMPONENTS, getLoadedPageComponent } from './pages/routeComponents';
import {
  getRouteByPath,
  normalizePath,
  NOT_FOUND_ROUTE,
  LEGACY_HASH_REDIRECTS,
} from './data/routes';
import { applyRouteHead } from './utils/seo';

function RouteFallback() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center bg-[#f8fafc]">
      <div className="font-mono text-xs uppercase tracking-widest text-slate-500">
        Loading Module...
      </div>
    </div>
  );
}

function isHomeRoutePath(pathname) {
  const n = normalizePath(pathname || '/');
  return n === '/' || n === '/index.html';
}

/**
 * Supports explicit `initialPath` and `origin` for build-time static prerendering
 * and hydration parity across every route.
 */
export default function App({
  initialPath,
  origin,
  isPrerender = false,
  wasPrerendered = false,
  initialTemplate = null,
  initialPageComponent = null,
  pageComponents = LAZY_PAGE_COMPONENTS,
}) {
  const [currentPath, setCurrentPath] = useState(() => {
    if (typeof initialPath === 'string') return initialPath;
    if (typeof window !== 'undefined') return window.location.pathname || '/';
    return '/';
  });
  const [showLoader, setShowLoader] = useState(() => {
    if (isPrerender || wasPrerendered || typeof window === 'undefined') return false;
    return (
      isHomeRoutePath(window.location.pathname) &&
      !window.matchMedia('(prefers-reduced-motion: reduce)').matches &&
      !window.location.hash
    );
  });

  // For hydrated prerendered HTML, mount client-only overlay only on `/` right after hydration
  useEffect(() => {
    if (isPrerender || !wasPrerendered) return;
    if (
      typeof window !== 'undefined' &&
      isHomeRoutePath(window.location.pathname) &&
      !window.matchMedia('(prefers-reduced-motion: reduce)').matches &&
      !window.location.hash
    ) {
      startTransition(() => setShowLoader(true));
    }
  }, [isPrerender, wasPrerendered]);

  // Handle canonical route aliases (/terms-of-service) and legacy standalone hash URLs (#home, #algo, etc.)
  // while leaving FAQ anchors (#source-code-ownership, #what-is-mql5, etc.) completely untouched.
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const p = normalizePath(window.location.pathname);
    if (p === '/terms-of-service') {
      const target = `/terms-and-conditions${window.location.search}${window.location.hash}`;
      window.history.replaceState({}, '', target);
      startTransition(() => setCurrentPath('/terms-and-conditions'));
      return;
    }

    const hash = (window.location.hash || '').toLowerCase();
    if (hash && LEGACY_HASH_REDIRECTS[hash]) {
      const target = `${LEGACY_HASH_REDIRECTS[hash]}${window.location.search}`;
      window.history.replaceState({}, '', target);
      startTransition(() => setCurrentPath(LEGACY_HASH_REDIRECTS[hash]));
    }
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const handlePopState = () => {
      setCurrentPath(window.location.pathname || '/');
      if (!window.location.hash) {
        window.scrollTo(0, 0);
      }
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const matchedRoute = getRouteByPath(currentPath);
  const activeRoute = matchedRoute || NOT_FOUND_ROUTE;

  // Keep <head> title, description, canonical, robots, OG, X card & JSON-LD synced on SPA navigation
  useEffect(() => {
    applyRouteHead(activeRoute, origin);
  }, [activeRoute, origin]);

  const navigate = useCallback((rawTarget) => {
    if (typeof window === 'undefined') return;
    const [pathPart, hashPart] = String(rawTarget || '/').split('#');
    const cleanPath = pathPart || '/';
    const finalUrl = hashPart ? `${cleanPath}#${hashPart}` : cleanPath;

    if (finalUrl !== `${window.location.pathname}${window.location.hash}`) {
      window.history.pushState({}, '', finalUrl);
    }
    setCurrentPath(cleanPath);

    if (hashPart) {
      window.requestAnimationFrame(() => {
        window.setTimeout(() => {
          const el = document.getElementById(hashPart);
          if (el) {
            if (el.tagName === 'DETAILS') el.setAttribute('open', '');
            el.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
        }, 60);
      });
    } else {
      window.scrollTo(0, 0);
    }
  }, []);

  const renderPage = () => {
    const syncInitial =
      initialPageComponent && activeRoute.template === initialTemplate
        ? initialPageComponent
        : getLoadedPageComponent(activeRoute.template);
    const PageComponent =
      syncInitial || pageComponents[activeRoute.template] || pageComponents.NotFoundPage;
    if (activeRoute.template === 'NotFoundPage') {
      return <PageComponent navigate={navigate} missingPath={normalizePath(currentPath)} />;
    }
    return <PageComponent navigate={navigate} />;
  };

  return (
    <div className="min-h-screen bg-[#07090e] text-[#F5F5F0] flex flex-col selection:bg-[#93404A] selection:text-white relative">
      {/* Accessible Skip Link */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[10000] focus:px-4 focus:py-2 focus:rounded-lg focus:bg-[#101B35] focus:text-white focus:font-mono focus:text-xs focus:shadow-lg"
      >
        Skip to main content
      </a>

      {/* Brief client-only visual loader (never blocks prerendered HTML or screen readers) */}
      {showLoader && <TradingLoadingScreen onFinished={() => setShowLoader(false)} />}

      {/* Global Navigation */}
      <Navbar currentPath={currentPath} navigate={navigate} />

      {/* Main Page Content */}
      <main id="main-content" tabIndex={-1} className="flex-grow relative z-10 pt-20 focus:outline-none">
        <div key={activeRoute.id} className="animate-page-enter">
          {isPrerender ||
          getLoadedPageComponent(activeRoute.template) ||
          (initialPageComponent && activeRoute.template === initialTemplate) ? (
            renderPage()
          ) : (
            <Suspense fallback={<RouteFallback />}>
              {renderPage()}
            </Suspense>
          )}
        </div>
      </main>

      {/* Floating WhatsApp Action */}
      <WhatsAppButton />

      {/* Global Footer */}
      <Footer navigate={navigate} />
    </div>
  );
}
