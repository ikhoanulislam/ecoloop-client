import type {
  ChatMessage,
  ChatResponse
} from "@/types/chat";

import {
  MAX_HISTORY_MESSAGES
} from "@/features/ai/config";

const API_URL = (
  process.env.NEXT_PUBLIC_API_URL ||
  "http://localhost:5000"
).replace(/\/+$/, "");

export async function sendAIMessage(
  messages: ChatMessage[]
): Promise<string> {
  const controller = new AbortController();

  const timeout = setTimeout(
    () => controller.abort(),
    30000
  );

  try {
    const response = await fetch(
      `${API_URL}/api/ai/chat`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        signal: controller.signal,
        body: JSON.stringify({
          messages: messages
            .slice(-MAX_HISTORY_MESSAGES)
            .map(message => ({
              role: message.role,
              content: message.content,
            })),
        }),
      }
    );

    if (response.status === 429) {
      throw new Error(
        "Too many requests. Please try again shortly."
      );
    }

    if (!response.ok) {
      throw new Error(
        "EcoAI is temporarily unavailable."
      );
    }

    const data: ChatResponse = await response.json();

    if (!data.success ||
        typeof data.reply !== "string" ||
        !data.reply.trim()) {
      throw new Error("Invalid AI response.");
    }

    return data.reply;

  } finally {
    clearTimeout(timeout);
  }
}
