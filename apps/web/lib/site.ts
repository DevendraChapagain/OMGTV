export const siteConfig = {
  name: "OMGTV",
  tagline: "Talk to someone new, right now.",
  description:
    "Free no-signup random video and text chat. No account, no profile. Meet real strangers, skip anytime.",
  contactEmail: process.env.NEXT_PUBLIC_CONTACT_EMAIL?.trim() || undefined,
} as const;
