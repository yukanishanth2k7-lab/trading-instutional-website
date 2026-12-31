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
          This draft describes how Qypulse, a daughter company of Reverie Synaptic Pulse, handles information submitted through this website. Legal entity and registered office details are pending review.
        </p>
      </LegalSection>

      <LegalSection index="02" title="Information We Collect">
        <p>
          We collect only the contact details you voluntarily provide when submitting an inquiry or newsletter request—such as your name, email address, phone number, organization name, and inquiry message.
        </p>
        <p>Formspree processes contact and newsletter submissions on our behalf.</p>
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
          The retention period for inquiry records is pending review. You can use the contact address below to ask about a previous submission.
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
          </a>.
        </p>
      </LegalSection>
    </LegalLayout>
  );
}
