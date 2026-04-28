"use client";

import { useChat, type UIMessage } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";
import { useState } from "react";

export function Chat({
  chatId,
  initialMessages = [],
}: {
  chatId: string;
  initialMessages?: UIMessage[];
}) {
  const { messages, sendMessage, status } = useChat({
    id: chatId,
    messages: initialMessages,
    transport: new DefaultChatTransport({ api: "/api/chat" }),
  });
  const [input, setInput] = useState("");

  const isStreaming = status === "submitted" || status === "streaming";

  return (
    <div className="flex flex-col flex-1 max-w-3xl w-full mx-auto p-4 sm:p-6">
      <div className="flex-1 overflow-y-auto space-y-4 pb-4">
        {messages.length === 0 && (
          <div className="rounded-xl border border-dashed border-amber-300/60 dark:border-stone-700 p-10 text-center bg-amber-50/30 dark:bg-stone-900/30">
            <p className="font-[family-name:var(--font-fraunces)] text-lg text-stone-700 dark:text-stone-300">
              Tell me how you&apos;re feeling, or ask for a recommendation.
            </p>
            <p className="mt-3 text-sm text-stone-500 italic">
              &ldquo;I&apos;m anxious about a presentation — what should I read
              tonight?&rdquo;
            </p>
          </div>
        )}

        {messages.map((m) => (
          <div
            key={m.id}
            className={
              m.role === "user"
                ? "rounded-2xl p-4 ml-12 bg-amber-100/50 dark:bg-amber-500/10 border border-amber-200/60 dark:border-amber-500/20"
                : "rounded-2xl p-4 mr-12 bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 shadow-sm"
            }
          >
            <div
              className={`text-[11px] uppercase tracking-wider mb-1.5 font-medium ${
                m.role === "user"
                  ? "text-amber-800 dark:text-amber-400"
                  : "text-stone-500"
              }`}
            >
              {m.role === "user" ? "You" : "Doctor Book"}
            </div>
            <div className="space-y-2 text-sm leading-relaxed whitespace-pre-wrap">
              {m.parts.map((part, i) => {
                if (part.type === "text") {
                  return <div key={i}>{part.text}</div>;
                }
                if (part.type.startsWith("tool-")) {
                  const toolPart = part as { state?: string; type: string };
                  const label = part.type.replace("tool-", "");
                  return (
                    <div
                      key={i}
                      className="text-xs italic text-stone-500 border-l-2 border-amber-400/60 pl-2.5 py-0.5"
                    >
                      {toolPart.state === "output-available"
                        ? `consulted ${label}`
                        : `consulting ${label}…`}
                    </div>
                  );
                }
                return null;
              })}
            </div>
          </div>
        ))}

        {isStreaming && messages[messages.length - 1]?.role === "user" && (
          <div className="text-sm text-stone-500 mr-12 px-4 italic">
            Doctor Book is thinking…
          </div>
        )}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (input.trim() && !isStreaming) {
            sendMessage({ text: input });
            setInput("");
          }
        }}
        className="flex gap-2 border-t border-amber-200/40 dark:border-stone-800 pt-4"
      >
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="What's on your mind?"
          disabled={isStreaming}
          className="flex-1 rounded-md border border-stone-300 dark:border-stone-700 px-4 py-2 text-sm bg-white dark:bg-stone-900 disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-amber-400/50"
        />
        <button
          type="submit"
          disabled={isStreaming || !input.trim()}
          className="rounded-md bg-amber-600 text-white px-5 py-2 text-sm font-medium hover:bg-amber-700 shadow-sm disabled:opacity-50 transition-colors"
        >
          Send
        </button>
      </form>
    </div>
  );
}
