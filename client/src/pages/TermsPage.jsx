import React from 'react';
import LegalLayout, { LegalSection } from '../components/LegalLayout';

export default function TermsPage({ navigate }) {
  return (
    <LegalLayout
      navigate={navigate}
      currentPath="/terms-and-conditions"
      eyebrow="Governance // Website Terms"
      title="Terms & Conditions"
    >
      <LegalSection index="01" title="Acceptance of Terms">
        <p>
          By accessing or browsing this website operated by Qypulse, a daughter company of Reverie Synaptic Pulse, you agree to comply with these Terms &amp; Conditions and all applicable laws. If you do not agree, please discontinue use of this website.
        </p>
      </LegalSection>

      <LegalSection index="02" title="Informational & Software Scope Only">
        <p>
          Qypulse develops quantitative research frameworks and algorithmic trading software tools. Nothing on this website constitutes investment advice, portfolio management, solicitation, or a guarantee of trading performance. Qypulse does not offer public subscriptions or payment plans through this website and does not collect brokerage API credentials.
        </p>
      </LegalSection>

      <LegalSection index="03" title="Intellectual Property">
        <p>
          Website text, visual designs, interface layouts, logos, source code, and documentation may be protected by intellectual property rights. Unauthorized reproduction, scraping, or redistribution is prohibited.
        </p>
      </LegalSection>

      <LegalSection index="04" title="Limitation of Liability">
        <p>
          This website and its illustrative tools (including market charts and simulation calculators) are provided on an &ldquo;as is&rdquo; and &ldquo;as available&rdquo; basis without warranties of any kind. To the fullest extent permitted by law, Qypulse and Reverie Synaptic Pulse disclaim liability for any trading losses, indirect damages, or reliance placed on illustrative figures shown on this site.
        </p>
      </LegalSection>

      <LegalSection index="05" title="Governing Law & Jurisdiction">
        <p>
          Governing law and jurisdiction are pending legal review. For inquiries, write to{' '}
          <a
            href="mailto:admin@reveriesynapticpulse.com"
            className="text-[#82313B] underline hover:text-[#93404A]"
          >
            admin@reveriesynapticpulse.com
          </a>
          .
        </p>
      </LegalSection>
    </LegalLayout>
  );
}
