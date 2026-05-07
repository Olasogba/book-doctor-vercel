import {
  convertToModelMessages,
  stepCountIs,
  streamText,
  type UIMessage,
} from "ai";
import { auth } from "@clerk/nextjs/server";
import { z } from "zod";
import { saveMessages } from "@/lib/chat/store";
import { logger, newRequestId } from "@/lib/logger";
import { CHAT_AGENT_PROMPT } from "@/lib/agents/prompts";
import { buildChatTools } from "@/lib/agents/chat-tools";
import { AGENT_LIMITS, chatModel } from "@/lib/agents/config";

export const maxDuration = AGENT_LIMITS.chatMaxDurationSec;

const RequestSchema = z.object({
  messages: z.array(z.unknown()).min(1, "messages required"),
  id: z.string().uuid().optional(),
  chatId: z.string().uuid().optional(),
});

export async function POST(req: Request) {
  const requestId = req.headers.get("x-request-id") ?? newRequestId();
  const start = Date.now();
  const log = logger.child({ requestId, route: "POST /api/chat" });

  const { userId } = await auth();
  if (!userId) {
    log.warn("chat.unauthorized");
    return new Response(
      JSON.stringify({ error: { code: "unauthorized", message: "Unauthorized" } }),
      {
        status: 401,
        headers: { "content-type": "application/json", "x-request-id": requestId },
      },
    );
  }

  let body: z.infer<typeof RequestSchema>;
  try {
    body = RequestSchema.parse(await req.json());
  } catch (err) {
    log.warn("chat.bad_request", { err });
    return new Response(
      JSON.stringify({
        error: { code: "bad_request", message: "Invalid request body" },
      }),
      {
        status: 400,
        headers: { "content-type": "application/json", "x-request-id": requestId },
      },
    );
  }

  const messages = body.messages as UIMessage[];
  const threadId = body.id ?? body.chatId;
  const requestLog = log.child({ userId, threadId });

  const { id: modelId, model } = chatModel();
  requestLog.info("chat.start", {
    model: modelId,
    messageCount: messages.length,
    lastUserChars:
      (messages[messages.length - 1] as UIMessage | undefined)?.parts
        ?.filter((p) => p.type === "text")
        .map((p) => (p as { text: string }).text)
        .join("").length ?? 0,
  });

  try {
    const result = streamText({
      model,
      system: CHAT_AGENT_PROMPT,
      messages: await convertToModelMessages(messages),
      stopWhen: stepCountIs(AGENT_LIMITS.chatMaxSteps),
      tools: buildChatTools(requestLog),
    });

    return result.toUIMessageStreamResponse({
      originalMessages: messages,
      headers: { "x-request-id": requestId },
      onFinish: async ({ messages: finalMessages }) => {
        requestLog.info("chat.finish", {
          ms: Date.now() - start,
          totalMessages: finalMessages.length,
        });
        if (!threadId) return;
        try {
          await saveMessages({
            threadId,
            userId,
            messages: finalMessages,
          });
        } catch (err) {
          requestLog.error("chat.persist_failed", { err });
        }
      },
    });
  } catch (err) {
    requestLog.error("chat.stream_failed", { err, ms: Date.now() - start });
    return new Response(
      JSON.stringify({
        error: { code: "internal_error", message: "Chat failed" },
      }),
      {
        status: 500,
        headers: { "content-type": "application/json", "x-request-id": requestId },
      },
    );
  }
}
