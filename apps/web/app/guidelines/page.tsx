import type { Metadata } from "next";
import Link from "next/link";

import { LegalPage } from "@/components/legal-page";

export const metadata: Metadata = {
  title: "Community guidelines",
  description:
    "The behaviour expected on OMGTV and how to report, block, and stay safer in random chats.",
};

export default function GuidelinesPage() {
  return (
    <LegalPage
      title="Community guidelines"
      updated="December 3, 2026"
      intro="These guidelines keep random chat usable for everyone. They apply to video and text chat. Breaking them can end your session, block future matches, or lead to a moderation record."
    >
      <section className="space-y-3">
        <h2>The basics</h2>
        <ul>
          <li>
            <strong>Be respectful.</strong> Everyone is welcome here. Treat
            people the way you want to be treated.
          </li>
          <li>
            <strong>Consent matters.</strong> Ask before sharing sexual content,
            recording, or taking screenshots. Never pressure anyone.
          </li>
          <li>
            <strong>No harassment.</strong> Threats, hate speech, stalking,
            doxxing, and targeted abuse are not allowed.
          </li>
          <li>
            <strong>No illegal content.</strong> Do not share content involving
            minors, non-consensual intimacy, violence, or anything illegal in
            your jurisdiction.
          </li>
          <li>
            <strong>No spam or scams.</strong> Do not advertise, phish, or
            attempt to move people to fraudulent links.
          </li>
          <li>
            <strong>Respect privacy.</strong> Do not share someone else&apos;s
            personal information, and do not reveal your own.
          </li>
        </ul>
      </section>

      <section className="space-y-3">
        <h2>Protecting yourself</h2>
        <ul>
          <li>Assume the other person can record or screenshot you.</li>
          <li>
            Never share your full name, address, workplace, school, financial
            details, passwords, or identity documents.
          </li>
          <li>
            Be careful with links. A stranger asking you to move to another app
            may be a scam.
          </li>
          <li>
            If a conversation feels wrong, end it. You do not need to explain
            yourself.
          </li>
        </ul>
      </section>

      <section className="space-y-3">
        <h2>Reporting and blocking</h2>
        <p>
          Use <strong>Report</strong> for behaviour that should be reviewed by a
          moderator. Reporting ends the chat immediately and blocks the person
          from matching with you for now. Use <strong>Block</strong> if you
          simply do not want to see them again. Both actions are available in
          the chat controls.
        </p>
        <p>
          Reports can include a category and optional details. Do not include
          unnecessary personal information. Deliberately false reports can pause
          your own matching. Reports involving minors or immediate threats
          should also be directed to local emergency services where appropriate.
        </p>
      </section>

      <section className="space-y-3">
        <h2>Moderation</h2>
        <p>
          The signaling server applies automated rate limits and abuse
          heuristics. Repeated reports can temporarily pause a session&apos;s
          ability to find new matches. Reports may be stored in Supabase for
          review, with pseudonymous references rather than public identities.
          Chat transcripts are not stored. This means moderation is necessarily
          limited; we cannot review what we do not have.
        </p>
      </section>

      <section className="space-y-3">
        <h2>No guarantee of safety</h2>
        <p>
          Random chat connects you with strangers. We do not pre-screen every
          participant and cannot guarantee anyone&apos;s behaviour. You use the
          service at your own risk. Read the{" "}
          <Link href="/privacy">privacy policy</Link> and{" "}
          <Link href="/terms">terms</Link> for more.
        </p>
      </section>
    </LegalPage>
  );
}
