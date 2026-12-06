import type { Metadata } from "next";

import { TextChatClient } from "@/components/chat/text-chat-client";

export const metadata: Metadata = {
  title: "Random text chat",
  description:
    "Start a free anonymous text chat with a random stranger. Real-time messages, typing indicators, no account, no stored conversations.",
};

export default function TextChatPage() {
  return <TextChatClient />;
}
