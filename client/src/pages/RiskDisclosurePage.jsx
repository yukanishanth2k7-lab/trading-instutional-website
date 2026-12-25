import React from 'react';
import LegalLayout, { LegalSection } from '../components/LegalLayout';

export default function RiskDisclosurePage({ navigate }) {
  return (
    <LegalLayout
      navigate={navigate}
      currentPath="/risk-disclosure"
      eyebrow="Compliance // Market & Technology Risks"
      title="Risk Disclosure"
      noticeTitle="Substantial Risk of Loss"
      noticeText="Trading Foreign Exchange (Forex), Commodities (including Gold / XAUUSD), Indices, and Derivatives carries a high level of risk and may not be suitable for all participants. You could sustain a loss of some or all of your capital."
    >
      <LegalSection index="01" title="Software Capabilities vs. Financial Advice">
        <p>
          Qypulse (a daughter company of Reverie Synaptic Pulse, &ldquo;[Insert Registered Legal Entity Name]&rdquo;) provides quantitative software engineering and technology concepts. Software capabilities—such as automated order-routing logic, risk parameters, or analytical indicators—are technical tools only and do not constitute personalized financial advice, portfolio management, or a recommendation to trade.
        </p>
      </LegalSection>

      <LegalSection index="02" title="Market Volatility & Leverage Risk">
        <p>
          Financial markets can experience rapid price swings, liquidity gaps, widened spreads, and slippage—especially during macroeconomic announcements or low-liquidity sessions. Trading on margin or with leverage magnifies both potential gains and potential losses.
        </p>
      </LegalSection>

      <LegalSection index="03" title="Hypothetical & Simulated Figures">
        <p>
          Any simulated return envelopes, backtest references, or calculator outputs shown on this website are purely illustrative. Simulated results do not reflect actual live trading and cannot account for real-world execution constraints, broker liquidity shifts, or unexpected market regimes. No profits or capital protection are guaranteed.
        </p>
      </LegalSection>

      <LegalSection index="04" title="Technical & Infrastructure Risks">
        <p>
          Automated trading software relies on external infrastructure including network connectivity, third-party brokerage servers, data feeds, and hardware uptime. Outages, latency spikes, or software misconfiguration can lead to delayed or unintended order outcomes.
        </p>
      </LegalSection>

      <LegalSection index="05" title="Regulatory Status & Non-Custodial Model">
        <p>
          Qypulse does not accept client funds, hold custody over user capital, or collect brokerage API credentials via this website. Qypulse makes no representation of regulatory registration, licensing, or approval ([Insert Applicable Regulatory Disclosures Following Legal Review]).
        </p>
      </LegalSection>
    </LegalLayout>
  );
}
