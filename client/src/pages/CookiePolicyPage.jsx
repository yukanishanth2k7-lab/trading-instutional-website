import React, { useState } from 'react';
import { CheckCircle2, RotateCcw } from 'lucide-react';
import LegalLayout, { LegalSection } from '../components/LegalLayout';

const CONSENT_STORAGE_KEY = 'qypulse-cookie-consent';

function readStoredConsent() {
  try {
    const raw = window.localStorage.getItem(CONSENT_STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export default function CookiePolicyPage({ navigate }) {
  const [savedConsent, setSavedConsent] = useState(() => readStoredConsent());
  const [statusMessage, setStatusMessage] = useState('');

  const handleSaveNecessaryOnly = () => {
    const payload = {
      essentialStorage: true,
      analyticsCookies: false,
      marketingCookies: false,
      savedAt: new Date().toISOString(),
    };
    try {
      window.localStorage.setItem(CONSENT_STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage restriction errors
    }
    setSavedConsent(payload);
    setStatusMessage('Preferences saved: Strictly necessary storage active.');
  };

  const handleResetConsent = () => {
    try {
      window.localStorage.removeItem(CONSENT_STORAGE_KEY);
    } catch {
      // Ignore storage restriction errors
    }
    setSavedConsent(null);
    setStatusMessage('Saved preference cleared from local browser storage.');
  };

  return (
    <LegalLayout
      navigate={navigate}
      currentPath="/cookie-policy"
      eyebrow="Transparency // Browser Storage & Consent"
      title="Cookie Policy"
    >
      <LegalSection index="01" title="Overview of Cookies & Local Storage">
        <p>
          This draft describes browser storage and external services on the Qypulse website, a daughter company of Reverie Synaptic Pulse.
        </p>
      </LegalSection>

      <LegalSection index="02" title="Technologies Actually Used">
        <div className="border-t border-b border-slate-900/15 divide-y divide-slate-900/10 text-sm">
          <div className="py-3.5 grid grid-cols-1 sm:grid-cols-12 gap-2 sm:gap-4">
            <div className="sm:col-span-4 font-semibold text-[#101B35]">
              Essential Local Storage
              <div className="font-mono text-[10px] uppercase tracking-wider text-[#047857] mt-0.5">
                Status: Always Active
              </div>
            </div>
            <div className="sm:col-span-8 text-[13.5px] text-[#475569]">
              Stores local interface state (<code className="font-mono text-xs text-[#101B35]">qypulse-theme</code>) and your saved preference choice (<code className="font-mono text-xs text-[#101B35]">qypulse-cookie-consent</code>) directly in your browser. Not shared externally.
            </div>
          </div>

          <div className="py-3.5 grid grid-cols-1 sm:grid-cols-12 gap-2 sm:gap-4">
            <div className="sm:col-span-4 font-semibold text-[#101B35]">
              Analytics &amp; Marketing Cookies
              <div className="font-mono text-[10px] uppercase tracking-wider text-[#93404A] mt-0.5">
                Status: Not Used
              </div>
            </div>
            <div className="sm:col-span-8 text-[13.5px] text-[#475569]">
              Qypulse does not currently use Google Analytics, advertising pixels, retargeting tags, or third-party behavioral tracking cookies on this site.
            </div>
          </div>
        </div>
      </LegalSection>

      <LegalSection index="03" title="Functional External Connections">
        <p>
          Your browser contacts Google Fonts and CDNFonts to display typefaces. When the market chart loads, your browser also connects to TradingView for the embedded chart and Gold API for the separate price quote. Embedded services may apply their own browser storage settings.
        </p>
      </LegalSection>

      <LegalSection index="04" title="Your Cookie & Storage Controls">
        <p>
          You may confirm or clear your saved Qypulse preference below. Use your browser settings to manage storage for third-party services.
        </p>

        <div className="legal-callout-navy rounded-md p-5 space-y-3.5 mt-2">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="legal-burgundy-tag font-mono text-[10px] uppercase tracking-[0.14em] font-semibold">
                Browser Storage Control
              </div>
              <div className="legal-ivory text-sm font-medium mt-0.5">
                Strictly Necessary Storage
              </div>
              <div className="legal-ivory-muted text-xs mt-0.5">
                {savedConsent?.savedAt
                  ? `Acknowledged on ${new Date(savedConsent.savedAt).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric',
                    })}`
                  : 'Active by default for essential UI preferences.'}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto">
              <button
                type="button"
                onClick={handleSaveNecessaryOnly}
                className="flex-1 sm:flex-none min-h-[44px] px-4 py-2.5 rounded bg-[#93404A] hover:bg-[#a64b56] text-white theme-keep-white font-mono text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer"
              >
                Acknowledge &amp; Save
              </button>
              <button
                type="button"
                onClick={handleResetConsent}
                className="min-h-[44px] px-4 py-2.5 rounded border border-[#FFF0DC]/25 text-[#FFF0DC] hover:bg-white/10 font-mono text-xs inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
            </div>
          </div>

          {statusMessage && (
            <div
              className="flex items-center gap-2 text-xs font-mono"
              style={{ color: '#6ee7b7' }}
            >
              <CheckCircle2 className="w-4 h-4 shrink-0" style={{ color: '#6ee7b7' }} />
              <span>{statusMessage}</span>
            </div>
          )}
        </div>
      </LegalSection>

      <LegalSection index="05" title="Contact for Privacy & Storage Inquiries">
        <p>
          Questions about this Cookie Policy may be sent to{' '}
          <a
            href="mailto:admin@reveriesynapticpulse.com"
            className="text-[#82313B] underline hover:text-[#93404A]"
          >
            admin@reveriesynapticpulse.com
          </a>.
        </p>
      </LegalSection>
    </LegalLayout>
  );
}
