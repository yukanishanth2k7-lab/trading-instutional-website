import React from 'react';
import LegalLayout, { LegalSection } from '../components/LegalLayout';

export default function TradingDisclaimerPage({ navigate }) {
  return (
    <LegalLayout
      navigate={navigate}
      currentPath="/trading-disclaimer"
      eyebrow="Disclosure // Software vs. Financial Advice"
      title="Trading Disclaimer"
    >
      <LegalSection index="01" title="Technology & Software Purpose Only">
        <p>
          Qypulse (a daughter company of Reverie Synaptic Pulse, &ldquo;[Insert Registered Legal Entity Name]&rdquo;) develops quantitative research tools, algorithmic execution software, and automated workflow systems. All content, charts, calculators, and technical descriptions on this website are provided strictly for informational and software demonstration purposes.
        </p>
      </LegalSection>

      <LegalSection index="02" title="No Investment Advice or Fiduciary Relationship">
        <p>
          Nothing published on this website—including strategy models, yield simulator outputs, technical metrics, or market visualizations—constitutes investment advice, financial planning, portfolio management, a trade recommendation, or an offer/solicitation to buy or sell any financial instrument. Qypulse does not act as a registered investment advisor, broker-dealer, or fund manager, and holds no regulatory licenses or certifications unless explicitly stated otherwise after formal registration.
        </p>
      </LegalSection>

      <LegalSection index="03" title="No Guarantees of Performance or Capital Protection">
        <p>
          Algorithmic trading software does not guarantee profits, win rates, execution speed under all market conditions, or protection against loss. Any simulated figures, illustrative return envelopes, or historical metrics displayed on this site are hypothetical in nature and do not predict future live performance.
        </p>
      </LegalSection>

      <LegalSection index="04" title="Non-Custodial Scope & No API Credential Collection">
        <p>
          Qypulse does not accept client deposits, custody trading capital, or collect brokerage API credentials through this website. Users remain solely responsible for their independent brokerage accounts, strategy configuration choices, risk limits, and compliance with applicable local laws and regulations.
        </p>
      </LegalSection>

      <LegalSection index="05" title="Independent Professional Consultation">
        <p>
          Before making any financial or trading decision, you should carefully evaluate your objectives, experience level, and risk tolerance, and consult an appropriately qualified and licensed financial, legal, or tax professional in your jurisdiction.
        </p>
      </LegalSection>
    </LegalLayout>
  );
}
