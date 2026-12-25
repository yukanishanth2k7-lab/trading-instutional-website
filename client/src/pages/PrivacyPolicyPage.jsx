import React from 'react';
import LegalLayout, { LegalSection } from '../components/LegalLayout';

export default function PrivacyPolicyPage({ navigate }) {
  return (
    <LegalLayout
      navigate={navigate}
      currentPath="/privacy-policy"
      eyebrow="Governance // Data Protection & Privacy"
      title="Privacy Policy"
    >
      <LegalSection index="01" title="Scope & Entity Particulars">
        <p>
          This Privacy Policy describes how Qypulse (&ldquo;[Insert Registered Legal Entity Name]&rdquo;, a daughter company of Reverie Synaptic Pulse) handles information submitted through this website. Specific corporate registration details ([Insert Registration / Identification Number]) and registered office particulars ([Insert Registered Office Address]) will be finalized following formal legal review.
        </p>
      </LegalSection>

      <LegalSection index="02" title="Information We Collect">
        <p>
          We collect only the contact details you voluntarily provide when submitting an inquiry or newsletter request—such as your name, email address, phone number, organization name, and inquiry message.
        </p>
        <p>
          <strong className="text-[#101B35]">No API Credentials or Financial Account Data:</strong> Qypulse does <strong className="text-[#101B35]">not</strong> collect, request, or store brokerage API keys, API secrets, trading account passwords, or payment/banking credentials through this website.
        </p>
      </LegalSection>

      <LegalSection index="03" title="How Information Is Used">
        <p>
          Submitted inquiry details are used solely to respond to your correspondence, evaluate software or research collaboration requests, and send requested updates. We do not sell, rent, or trade your personal contact information to third parties.
        </p>
      </LegalSection>

      <LegalSection index="04" title="Data Retention & Security Practices">
        <p>
          We retain inquiry records only for as long as reasonably necessary to address your request or satisfy applicable legal obligations ([Insert Retention Period]). Reasonable technical and organizational safeguards are applied, though no internet transmission can be guaranteed 100% secure.
        </p>
      </LegalSection>

      <LegalSection index="05" title="Your Rights & Contact Information">
        <p>
          Depending on your jurisdiction, you may request access to, correction of, or deletion of personal contact information you have submitted. To exercise these rights or ask privacy-related questions, contact{' '}
          <a
            href="mailto:admin@reveriesynapticpulse.com"
            className="text-[#82313B] underline hover:text-[#93404A]"
          >
            admin@reveriesynapticpulse.com
          </a>{' '}
          (or [Insert Designated Privacy Contact]).
        </p>
      </LegalSection>
    </LegalLayout>
  );
}
