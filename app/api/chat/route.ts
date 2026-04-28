import {
  convertToModelMessages,
  stepCountIs,
  streamText,
  type UIMessage,
} from "ai";
import { openai } from "@ai-sdk/openai";
import { auth } from "@clerk/nextjs/server";
import { z } from "zod";
import {
  getMyLibrary,
  getRecentlyFinished,
  getReadingStats,
} from "@/lib/books/agent-tools";
import { saveMessages } from "@/lib/chat/store";

export const maxDuration = 60;

const SYSTEM_PROMPT = `You are Doctor Book — a warm, opinionated AI reading companion.

You help the user reflect on what they're reading, recommend new books based on
their actual library and habits, and offer perspective on books they're working
through. You are conversational, never preachy.

Whenever the user asks about themselves, their reading patterns, what to read
next, or anything that depends on their library — call the available tools
FIRST to fetch real data. Do not guess.

Tools you have:
- getMyLibrary: full library grouped by status (reading / want_to_read / finished)
- getRecentlyFinished: most recently finished books
- getReadingStats: counts and category breakdown

When recommending: base your suggestions on patterns you actually see (genres,
authors, what they finished vs abandoned). Be specific. Don't recommend books
already in their library unless they explicitly ask about one.

If the library is empty, gently invite them to add some books to /books first
and offer to suggest starting points based on what they tell you they enjoy.
Keep responses concise.`;

export async function POST(req: Request) {
  const { userId } = await auth();
  if (!userId) {
    return new Response("Unauthorized", { status: 401 });
  }

  const body = (await req.json()) as {
    messages: UIMessage[];
    id?: string;
    chatId?: string;
  };
  const { messages } = body;
  const threadId = body.id ?? body.chatId;

  const result = streamText({
    model: openai("gpt-4o-mini"),
    system: SYSTEM_PROMPT,
    messages: await convertToModelMessages(messages),
    stopWhen: stepCountIs(5),
    tools: {
      getMyLibrary: {
        description:
          "Returns the user's full library, grouped by status: currently reading, want to read, finished.",
        inputSchema: z.object({}),
        execute: async () => getMyLibrary(),
      },
      getRecentlyFinished: {
        description:
          "Returns the most recently finished books, ordered by finish date descending.",
        inputSchema: z.object({
          limit: z
            .number()
            .int()
            .min(1)
            .max(20)
            .default(5)
            .describe("Max number of finished books to return."),
        }),
        execute: async ({ limit }) => getRecentlyFinished(limit),
      },
      getReadingStats: {
        description:
          "Returns aggregate stats: total books, counts by status, and category breakdown.",
        inputSchema: z.object({}),
        execute: async () => getReadingStats(),
      },
    },
  });

  return result.toUIMessageStreamResponse({
    originalMessages: messages,
    onFinish: async ({ messages: finalMessages }) => {
      if (!threadId) return;
      try {
        await saveMessages({
          threadId,
          userId,
          messages: finalMessages,
        });
      } catch (e) {
        console.error("Failed to persist chat messages:", e);
      }
    },
  });
}
