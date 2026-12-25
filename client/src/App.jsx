import React, { useState, useEffect, Suspense, lazy } from 'react';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import WhatsAppButton from './components/WhatsAppButton';
import HomePage from './pages/HomePage';
import TradingLoadingScreen from './components/TradingLoadingScreen';

const AlgoTradingPage = lazy(() => import('./pages/AlgoTradingPage'));
const ContactPage = lazy(() => import('./pages/ContactPage'));
const RiskDisclosurePage = lazy(() => import('./pages/RiskDisclosurePage'));
const PrivacyPolicyPage = lazy(() => import('./pages/PrivacyPolicyPage'));
const CookiePolicyPage = lazy(() => import('./pages/CookiePolicyPage'));
const TermsPage = lazy(() => import('./pages/TermsPage'));
const TradingDisclaimerPage = lazy(() => import('./pages/TradingDisclaimerPage'));

function RouteFallback() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center bg-[#07090e]">
      <div className="font-mono text-xs uppercase tracking-widest text-slate-400">
        Loading Module...
      </div>
    </div>
  );
}

export default function App() {
  const [currentPath, setCurrentPath] = useState(window.location.pathname || '/');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const handlePopState = () => {
      setCurrentPath(window.location.pathname || '/');
      window.scrollTo(0, 0);
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigate = (path) => {
    window.history.pushState({}, '', path);
    setCurrentPath(path);
    window.scrollTo(0, 0);
  };

  // Render current page based on pathname
  const renderPage = () => {
    const p = currentPath.toLowerCase().replace(/\/+$/, '') || '/';

    if (p === '/algorithmic-trading-solutions') {
      return <AlgoTradingPage navigate={navigate} />;
    }
    if (p === '/contact') {
      return <ContactPage navigate={navigate} />;
    }
    if (p === '/risk-disclosure') {
      return <RiskDisclosurePage navigate={navigate} />;
    }
    if (p === '/privacy-policy') {
      return <PrivacyPolicyPage navigate={navigate} />;
    }
    if (p === '/cookie-policy') {
      return <CookiePolicyPage navigate={navigate} />;
    }
    if (p === '/terms-and-conditions' || p === '/terms-of-service') {
      return <TermsPage navigate={navigate} />;
    }
    if (p === '/trading-disclaimer') {
      return <TradingDisclaimerPage navigate={navigate} />;
    }

    // Default Home
    return <HomePage navigate={navigate} />;
  };

  return (
    <div className="min-h-screen bg-[#07090e] text-[#F5F5F0] flex flex-col selection:bg-[#93404A] selection:text-white relative">
      {/* Trading Graph Loading Screen with Official Logo */}
      {isLoading && <TradingLoadingScreen onFinished={() => setIsLoading(false)} />}

      {/* Global Navigation */}
      <Navbar currentPath={currentPath} navigate={navigate} />

      {/* Main Page Content */}
      <main className="flex-grow relative z-10 pt-20">
        <div key={currentPath} className="animate-page-enter">
          <Suspense fallback={<RouteFallback />}>
            {renderPage()}
          </Suspense>
        </div>
      </main>

      {/* Floating WhatsApp Action */}
      <WhatsAppButton />

      {/* Global Footer */}
      <Footer navigate={navigate} />
    </div>
  );
}
