import type { Metadata } from "next";

import { VideoChatClient } from "@/components/chat/video-chat-client";

export const metadata: Metadata = {
  title: "Random video chat",
  description:
    "Start a free random video chat with in-call messaging and emoji. No account, no profile. Camera and microphone only turn on when you agree.",
};

export default function VideoChatPage() {
  return <VideoChatClient />;
}
