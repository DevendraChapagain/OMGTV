import type { Metadata } from "next";
import Link from "next/link";

import { LegalPage } from "@/components/legal-page";
import { siteConfig } from "@/lib/site";

export const metadata: Metadata = {
  title: "Terms of service",
  description: "The rules for using OMGTV random video and text chat.",
};

export default function TermsPage() {
  return (
    <LegalPage
      title="Terms of service"
      updated="December 3, 2026"
      intro="These terms govern your use of this OMGTV deployment. By using the service, you agree to them. If you do not agree, do not use the service."
    >
      <section className="space-y-3">
        <h2>1. Eligibility</h2>
        <p>
          You must be legally able to enter into these terms, or use the service
          with the involvement of a parent or guardian. You must not use the
          service if you are barred from doing so under applicable law.
        </p>
      </section>

      <section className="space-y-3">
        <h2>2. The service</h2>
        <p>
          OMGTV provides random one-to-one video and text chat with strangers.
          No account is created. Sessions are temporary. Availability is not
          guaranteed: queues, matches, signaling, and peer-to-peer connections
          can fail or be interrupted. The service is provided free of charge and
          may change or be discontinued at any time.
        </p>
      </section>

      <section className="space-y-3">
        <h2>3. Your responsibilities</h2>
        <ul>
          <li>Use the service lawfully and respect other people.</li>
          <li>Do not broadcast nudity or sexual content without consent, and never content involving minors.</li>
          <li>Do not harass, threaten, stalk, dox, or discriminate against others.</li>
          <li>Do not record or redistribute another person&apos;s image or voice without their consent.</li>
          <li>Do not share another person&apos;s private information.</li>
          <li>Do not use bots, scrapers, exploits, or automated tools to abuse matching or the signaling server.</li>
          <li>Do not attempt to bypass rate limits, blocks, moderation, or security controls.</li>
          <li>Do not impersonate others or misrepresent your age.</li>
        </ul>
      </section>

      <section className="space-y-3">
        <h2>4. Consent and privacy</h2>
        <p>
          You are responsible for obtaining consent before enabling your camera
          or microphone and before sharing any personal information. Video and
          audio are transmitted peer-to-peer or via a TURN relay; they are not
          recorded by the application. The other participant may still record
          their screen. Never assume a conversation is private. See the{" "}
          <Link href="/privacy">privacy policy</Link> for details about
          processing.
        </p>
      </section>

      <section className="space-y-3">
        <h2>5. Safety and moderation</h2>
        <p>
          We do not screen every participant before they join, and we cannot
          guarantee that anyone behaves appropriately. You use the service at
          your own risk. Report and block tools are available. We may end
          sessions, apply temporary matching restrictions, or preserve reports
          where needed for safety and legal compliance. We are not obligated to
          monitor every conversation, and we may not be able to verify a report.
        </p>
      </section>

      <section className="space-y-3">
        <h2>6. No guarantee of anonymity or safety</h2>
        <p>
          The service is designed to avoid requiring accounts and to limit the
          personal information it collects. It does not make you untraceable.
          Infrastructure providers, network operators, and the other
          participant may be able to observe technical information. No platform
          can guarantee your safety when talking to strangers. Use your
          judgment.
        </p>
      </section>

      <section className="space-y-3">
        <h2>7. Your content</h2>
        <p>
          You retain responsibility for what you transmit. By using the service,
          you grant the operator the limited permission needed to relay your
          messages and media to your match and to operate safety controls. We do
          not claim ownership of your conversations. Do not transmit content
          that you do not have the right to share.
        </p>
      </section>

      <section className="space-y-3">
        <h2>8. Third-party services</h2>
        <p>
          The service relies on third-party hosting, STUN/TURN infrastructure,
          and optionally Supabase for moderation records. Your use may also be
          subject to those providers&apos; terms. Links to other sites are not
          endorsements.
        </p>
      </section>

      <section className="space-y-3">
        <h2>9. Disclaimers</h2>
        <p>
          The service is provided “as is” and “as available”, without warranties
          of any kind, to the maximum extent permitted by law. We do not warrant
          uninterrupted operation, successful connections, the conduct of other
          users, or the accuracy of anything said in a chat.
        </p>
      </section>

      <section className="space-y-3">
        <h2>10. Limitation of liability</h2>
        <p>
          To the maximum extent permitted by law, the operator is not liable for
          indirect, incidental, special, consequential, or punitive damages, or
          for lost data, personal injury, or harm arising from conversations
          with other users. Nothing in these terms excludes liability that
          cannot legally be excluded.
        </p>
      </section>

      <section className="space-y-3">
        <h2>11. Changes and contact</h2>
        <p>
          These terms may be updated from time to time. Continued use after an
          update means you accept the revised terms. For questions,{" "}
          {siteConfig.contactEmail ? (
            <>
              email{" "}
              <a href={`mailto:${siteConfig.contactEmail}`}>
                {siteConfig.contactEmail}
              </a>
              .
            </>
          ) : (
            <>contact the operator of this deployment.</>
          )}
        </p>
      </section>
    </LegalPage>
  );
}
