import React, { useMemo, useState } from 'react';
import { ArrowRight, Search, HelpCircle, ExternalLink } from 'lucide-react';
import Breadcrumbs from '../components/Breadcrumbs';
import AppLink from '../components/AppLink';
import FaqAccordion from '../components/FaqAccordion';
import { FAQ_TOPICS, getFaqHubEntriesByTopic } from '../data/faqData';
import { getRouteByPath } from '../data/routes';

export default function FaqPage({ navigate }) {
  const [query, setQuery] = useState('');
  const route = getRouteByPath('/faq');

  const normalizedQuery = query.trim().toLowerCase();

  // Group approved FAQs by topic.
  // Entries owned directly by /faq render in full inside native <details>/<summary>.
  // Entries owned by another page link directly to that canonical owner answer.
  const groupedTopics = useMemo(() => {
    return FAQ_TOPICS.map((topic) => {
      const entries = getFaqHubEntriesByTopic(topic.id);
      const filtered = normalizedQuery
        ? entries.filter(
            (e) =>
              e.question.toLowerCase().includes(normalizedQuery) ||
              e.answer.toLowerCase().includes(normalizedQuery)
          )
        : entries;

      return {
        ...topic,
        ownedHere: filtered.filter((e) => e.ownerPath === '/faq'),
        ownedElsewhere: filtered.filter((e) => e.ownerPath !== '/faq'),
        totalMatches: filtered.length,
      };
    }).filter((t) => t.totalMatches > 0);
  }, [normalizedQuery]);

  return (
    <div className="relative pt-4 pb-16 sm:pt-20 sm:pb-24 bg-[#07090e] text-[#F5F5F0]">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 sm:pt-6">
        <Breadcrumbs items={route?.breadcrumb} navigate={navigate} className="mb-5 sm:mb-8" />

        {/* Masthead */}
        <header className="max-w-3xl space-y-4 mb-10">
          <div className="cyber-badge inline-flex items-center gap-2">
            <HelpCircle className="w-3.5 h-3.5 text-[#93404A]" aria-hidden="true" />
            <span>Technical &amp; Operational Guidance</span>
          </div>

          <h1 className="font-heading text-3xl sm:text-5xl font-black text-[#F5F5F0] tracking-tight leading-[1.1]">
            MT5 Development <span className="text-gradient-orange">Frequently Asked Questions</span>
          </h1>

          <p className="text-sm sm:text-base text-[#A3A3A3] leading-relaxed font-light">
            Direct answers covering Qypulse, MetaTrader 5 (MT5) Expert Advisors (EAs), MQL5, project briefs, backtesting versus demo trials, deployment, pricing, source-code handover, and privacy.
          </p>
        </header>

        {/* Progressive-enhancement filter (never hides answers with JS disabled) */}
        <div className="mb-10 print:hidden">
          <label htmlFor="faq-filter" className="block text-xs font-mono text-[#A3A3A3] mb-2">
            Filter questions by keyword
          </label>
          <div className="relative max-w-md">
            <Search
              aria-hidden="true"
              className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            />
            <input
              id="faq-filter"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="e.g. MQL5, forward test, MQ5, broker"
              className="w-full min-h-[44px] rounded-xl pl-10 pr-4 py-3 sm:py-2.5 text-base sm:text-sm font-mono bg-[#050505] border border-white/10 text-[#F5F5F0] focus:outline-none focus:border-[#93404A]"
            />
          </div>
          {normalizedQuery && (
            <p className="mt-2 text-xs font-mono text-slate-400" aria-live="polite">
              Showing {groupedTopics.reduce((sum, t) => sum + t.totalMatches, 0)} matching question(s).{' '}
              <button
                type="button"
                onClick={() => setQuery('')}
                className="text-[#82313B] underline cursor-pointer inline-flex items-center min-h-[44px] sm:min-h-0 px-1"
              >
                Clear filter
              </button>
            </p>
          )}
        </div>

        {/* Linked Table of Contents */}
        <nav
          aria-label="FAQ topics"
          className="glass-card rounded-2xl p-5 sm:p-6 mb-12 border border-white/10"
        >
          <div className="text-xs font-mono uppercase tracking-wider text-slate-400 mb-3">
            Jump to a topic
          </div>
          <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-y-0.5 sm:gap-2.5 text-sm">
            {FAQ_TOPICS.map((topic) => (
              <li key={topic.id}>
                <a
                  href={`#${topic.id}`}
                  className="inline-flex items-center gap-2 min-h-[44px] sm:min-h-0 py-1.5 sm:py-0 text-[#F5F5F0] hover:text-[#82313B] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#93404A] rounded"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-[#93404A] shrink-0" aria-hidden="true" />
                  <span>{topic.title}</span>
                </a>
              </li>
            ))}
          </ul>
        </nav>

        {/* Risk notice visible even when all FAQs are collapsed */}
        <div className="glass-card rounded-2xl p-5 mb-12 border border-[#93404A]/30 text-xs sm:text-sm text-[#A3A3A3] leading-relaxed">
          <strong className="text-[#F5F5F0]">Important notice:</strong> Automated trading software executes programmed rules only and carries technical and market risk. It cannot guarantee profits, win rates, or protection against losses. Read the{' '}
          <AppLink to="/risk-disclosure" navigate={navigate} className="text-[#82313B] underline">
            Risk Disclosure
          </AppLink>{' '}
          and{' '}
          <AppLink to="/trading-disclaimer" navigate={navigate} className="text-[#82313B] underline">
            Trading Disclaimer
          </AppLink>{' '}
          before connecting any software to a trading account.
        </div>

        {/* Grouped FAQ Sections */}
        <div className="space-y-14">
          {groupedTopics.length === 0 ? (
            <div className="glass-card rounded-2xl p-8 text-center space-y-3">
              <p className="text-sm text-[#A3A3A3]">
                No technical FAQ entries matched &ldquo;{query}&rdquo;.
              </p>
              <button
                type="button"
                onClick={() => setQuery('')}
                className="btn-orange-glow px-5 py-2.5 rounded-full font-mono text-xs font-semibold uppercase tracking-wider cursor-pointer"
              >
                Show all questions
              </button>
            </div>
          ) : (
            groupedTopics.map((topic, idx) => (
              <section key={topic.id} id={topic.id} className={`scroll-mt-28 space-y-5 ${idx > 0 ? 'cv-auto' : ''}`}>
                <div className="border-b border-white/10 pb-3">
                  <h2 className="font-heading text-2xl sm:text-3xl font-bold text-[#F5F5F0]">
                    {topic.title}
                  </h2>
                  <p className="text-sm text-[#A3A3A3] mt-1 font-light">
                    {topic.description}
                  </p>
                </div>

                {topic.ownedHere.length > 0 && (
                  <FaqAccordion items={topic.ownedHere} navigate={navigate} pageId="faq" />
                )}

                {topic.ownedElsewhere.length > 0 && (
                  <div className="glass-card rounded-2xl p-5 border border-white/10 space-y-2.5">
                    <div className="text-xs font-mono uppercase tracking-wider text-slate-400">
                      Answered in context on related pages
                    </div>
                    <ul className="space-y-1 sm:space-y-2">
                      {topic.ownedElsewhere.map((item) => (
                        <li key={item.anchor}>
                          <AppLink
                            to={`${item.ownerPath}#${item.anchor}`}
                            navigate={navigate}
                            className="inline-flex items-center gap-2 min-h-[44px] sm:min-h-0 py-1.5 sm:py-0 text-sm text-[#82313B] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#93404A] rounded"
                          >
                            <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                            <span>{item.question}</span>
                          </AppLink>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="pt-1">
                  <AppLink
                    to={topic.ctaPath}
                    navigate={navigate}
                    className="inline-flex items-center gap-2 min-h-[44px] sm:min-h-0 py-1.5 sm:py-0 text-xs font-mono font-semibold uppercase tracking-wider text-[#82313B] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#93404A] rounded"
                  >
                    <span>{topic.ctaLabel}</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </AppLink>
                </div>
              </section>
            ))
          )}
        </div>

        {/* Bottom Enquiry CTA */}
        <section className="mt-20 glass-card rounded-3xl p-8 sm:p-10 text-center border border-[#93404A]/30 space-y-4 cv-auto">
          <h2 className="font-heading text-2xl sm:text-3xl font-bold text-[#F5F5F0]">
            Have a specific MT5 question?
          </h2>
          <p className="text-sm text-[#A3A3A3] max-w-xl mx-auto font-light">
            Share a high-level summary of your platform, rules, and goals. Leave out passwords, API keys, and broker logins.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <AppLink
              to="/contact"
              navigate={navigate}
              className="btn-orange-glow px-7 py-3 rounded-full font-mono text-xs font-bold uppercase tracking-wider inline-flex items-center gap-2"
            >
              <span>Discuss your MT5 project</span>
              <ArrowRight className="w-4 h-4 text-white" aria-hidden="true" />
            </AppLink>
            <AppLink
              to="/algorithmic-trading-solutions"
              navigate={navigate}
              className="liquid-pill px-7 py-3 rounded-full font-mono text-xs uppercase tracking-wider text-[#F5F5F0] hover:text-[#82313B]"
            >
              Explore MT5 development
            </AppLink>
          </div>
        </section>
      </div>
    </div>
  );
}
