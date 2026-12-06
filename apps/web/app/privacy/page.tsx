import type { Metadata } from "next";

import { LegalPage } from "@/components/legal-page";
import { siteConfig } from "@/lib/site";

export const metadata: Metadata = {
  title: "Privacy policy",
  description:
    "How OMGTV handles anonymous sessions, connection metadata, reports, and video chat data.",
};

export default function PrivacyPage() {
  const relayForced = process.env.NEXT_PUBLIC_ICE_TRANSPORT_POLICY === "relay";

  return (
    <LegalPage
      title="Privacy policy"
      updated="December 3, 2026"
      intro="This policy explains what this deployment of OMGTV processes when you use random video or text chat. It is written to match how the software actually behaves. If you run your own deployment, you are responsible for adapting this policy to your jurisdiction and infrastructure."
    >
      <section className="space-y-3">
        <h2>1. The short version</h2>
        <ul>
          <li>No account, email address, phone number, password, or profile is required.</li>
          <li>We do not record or store video, audio, or text conversations in the application database.</li>
          <li>Temporary session data lives in server memory and is discarded when you disconnect.</li>
          <li>We process limited connection metadata (including IP address) in memory to rate-limit abuse and keep the service working.</li>
          <li>Abuse reports are stored for moderation. A report can include your reason, optional details, and pseudonymous references to the sessions involved.</li>
          <li>This is not a guarantee of anonymity or safety. Other users can still screenshot, record, or behave badly.</li>
        </ul>
      </section>

      <section className="space-y-3">
        <h2>2. Information processed</h2>

        <h3>Session data</h3>
        <p>
          When you open a chat, the browser generates a random token stored in
          <code className="mx-1 rounded bg-secondary px-1.5 py-0.5 font-mono text-xs text-foreground">sessionStorage</code>
          for that tab. The signaling server converts it into a short-lived,
          hashed session reference used to keep matchmaking and block controls
          stable across reconnects. It is not an account and is not shown to
          other users.
        </p>

        <h3>Connection metadata</h3>
        <p>
          The signaling server processes your IP address transiently to apply
          connection rate limits and abuse controls. IP addresses are hashed in
          memory and are not included in matching messages sent to other users.
          Standard server and proxy logs may also contain technical request
          metadata, depending on how this deployment is hosted.
        </p>

        <h3>Video and audio</h3>
        <p>
          Camera and microphone access is requested only after you press the
          start button and grant browser permission. Video and audio are
          transmitted directly between participants using WebRTC whenever the
          network allows. The signaling server coordinates connection setup but
          does not receive or record your media stream.
        </p>
        <p>
          WebRTC is a peer-to-peer technology. Unless this deployment forces
          relay mode, network-level details such as IP addresses may be exposed
          to the other participant as part of establishing the connection.{" "}
          {relayForced
            ? "This deployment is configured to force media through a TURN relay, which reduces direct network exposure at the cost of using relay bandwidth."
            : "This deployment does not force relay mode, so treat network-level anonymity as limited."}
        </p>

        <h3>Text messages</h3>
        <p>
          Text messages in video and text chats are relayed through the
          signaling server in real time and held only in memory for delivery.
          They are not written to a database by the application. The recipient
          can still copy or screenshot them.
        </p>

        <h3>Optional matching preferences</h3>
        <p>
          Language, country, gender, and “looking for” choices are used only for
          matching. Language and country values are coarse preferences, not
          values derived from your IP address. If you select a gender, it is
          shared with your match as self-reported information. “Prefer not to
          say” and “Anyone” share no value for that field.
        </p>

        <h3>Reports</h3>
        <p>
          When you report someone, we store the report reason, any optional
          details you provide, the mode of chat, a timestamp, and pseudonymous
          references for the reporter and reported session. We do not attach the
          chat transcript. Reports may be stored in Supabase or, if Supabase is
          not configured, in a bounded in-memory buffer that is lost when the
          server restarts. Reports may be reviewed by moderators and used to
          restrict abusive sessions.
        </p>

        <h3>Local preferences</h3>
        <p>
          The theme choice is stored in your browser&apos;s local storage. Age
          and consent checkboxes are not persisted by the application; they are
          confirmed in the page state. We do not use advertising cookies or
          third-party analytics by default.
        </p>
      </section>

      <section className="space-y-3">
        <h2>3. Why we process this information</h2>
        <ul>
          <li>To match you with another available participant.</li>
          <li>To establish and relay WebRTC signaling messages.</li>
          <li>To prevent spam, automated abuse, and denial-of-service attempts.</li>
          <li>To review reports and apply safety measures.</li>
          <li>To operate, secure, and troubleshoot the service.</li>
        </ul>
      </section>

      <section className="space-y-3">
        <h2>4. Sharing and third parties</h2>
        <p>
          Your match receives a random display name, your self-reported gender
          if you selected one, any language/country preference you selected, and
          the media or text you choose to send. We do not sell
          personal information. Infrastructure providers may process technical
          data on our behalf, including the web host, signaling host, database
          provider (if reports are persisted), and any configured STUN/TURN
          service. STUN servers help browsers discover network paths. TURN
          servers relay encrypted media when a direct connection is not
          possible.
        </p>
        <p>
          We may disclose information if required by law, to protect users or
          the public, or to investigate abuse. Because we do not store chat
          content, we generally cannot provide transcripts.
        </p>
      </section>

      <section className="space-y-3">
        <h2>5. Retention</h2>
        <p>
          Matchmaking, match, typing, and signaling state are ephemeral and are
          removed when sessions end or become stale. Reports are retained by the
          operator for as long as needed to handle moderation, safety, and legal
          obligations. The software does not automatically delete Supabase
          reports; operators should configure a retention period appropriate to
          their jurisdiction.
        </p>
      </section>

      <section className="space-y-3">
        <h2>6. Children</h2>
        <p>
          OMGTV is for adults aged 18 and over. It is not directed at children.
          If you believe a minor is using the service, report the session
          immediately. Reports involving minors are treated as a priority.
        </p>
      </section>

      <section className="space-y-3">
        <h2>7. Your choices and rights</h2>
        <p>
          You can leave a chat at any time, turn off camera or microphone, clear
          your browser storage, and decline camera or microphone permissions.
          Depending on your jurisdiction, you may have rights to access, correct,
          or delete personal data. Because sessions are anonymous, we may be
          unable to identify you without additional information. Contact the
          operator of this deployment to make a request.
        </p>
      </section>

      <section className="space-y-3">
        <h2>8. Security</h2>
        <p>
          We use HTTPS and secure WebSocket connections in production, validate
          signaling messages, restrict relay targets to active matches, and
          apply rate limits. No system is perfectly secure, and no anonymous
          chat platform can guarantee complete anonymity or safety. Protect
          yourself by not sharing identifying details.
        </p>
      </section>

      <section className="space-y-3">
        <h2>9. Changes</h2>
        <p>
          This policy may be updated as the service changes. Material changes
          will be reflected by a new “last updated” date on this page.
        </p>
      </section>

      <section className="space-y-3">
        <h2>10. Contact</h2>
        <p>
          {siteConfig.contactEmail ? (
            <>
              Privacy questions can be sent to{" "}
              <a href={`mailto:${siteConfig.contactEmail}`}>
                {siteConfig.contactEmail}
              </a>
              .
            </>
          ) : (
            <>
              Contact the operator of this deployment using the contact details
              published for this site. Do not send personal information about
              other users unless it is necessary for a safety report.
            </>
          )}
        </p>
      </section>
    </LegalPage>
  );
}
