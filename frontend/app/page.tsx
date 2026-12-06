import type { Metadata } from "next";

import { ExperiencePreview } from "@/components/landing/experience-preview";
import { FAQSection } from "@/components/landing/faq";
import { FeaturesSection } from "@/components/landing/features";
import { FinalCTASection } from "@/components/landing/final-cta";
import { LandingFooter } from "@/components/landing/footer";
import { GamesShowcase } from "@/components/landing/games-showcase";
import { HeroSection } from "@/components/landing/hero";
import { HowItWorksSection } from "@/components/landing/how-it-works";
import { InterestsSection } from "@/components/landing/interests";
import { AnnouncementBar, Navbar } from "@/components/landing/navbar";
import { SafetySection } from "@/components/landing/safety";
import { StatsSection } from "@/components/landing/stats";
import { WhyOmgTvSection } from "@/components/landing/why-omgtv";

const title = "OMGTV - Meet. Chat. Play.";
const description =
  "Free random video and text chat with strangers - plus multiplayer games like Tic-Tac-Toe, Rock Paper Scissors, Draw & Guess, and Would You Rather. No sign-up required.";

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: "/" },
  openGraph: {
    title,
    description,
    url: "/",
    type: "website",
  },
  twitter: {
    card: "summary",
    title,
    description,
  },
};

export default function HomePage() {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        name: "OMGTV",
        url: siteUrl,
      },
      {
        "@type": "WebSite",
        name: "OMGTV",
        url: siteUrl,
        description,
      },
    ],
  };

  return (
    <div className="dark min-h-dvh bg-background text-foreground">
      <AnnouncementBar />
      <Navbar />

      <main>
        <HeroSection />
        <ExperiencePreview />
        <HowItWorksSection />
        <FeaturesSection />
        <GamesShowcase />
        <InterestsSection />
        <WhyOmgTvSection />
        <SafetySection />
        <StatsSection />
        <FAQSection />
        <FinalCTASection />
      </main>

      <LandingFooter />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
    </div>
  );
}
