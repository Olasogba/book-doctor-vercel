"use client";

import { useTransition } from "react";
import { clearThread } from "../actions";

export function ClearChatButton({ threadId }: { threadId: string }) {
  const [pending, startTransition] = useTransition();

  return (
    <button
      onClick={() => {
        if (!confirm("Clear chat history? This cannot be undone.")) return;
        startTransition(async () => {
          await clearThread(threadId);
          window.location.reload();
        });
      }}
      disabled={pending}
      className="text-xs rounded-md border border-stone-300 dark:border-stone-700 px-3 py-1.5 text-stone-600 dark:text-stone-400 hover:bg-stone-50 dark:hover:bg-stone-800 disabled:opacity-50 transition-colors whitespace-nowrap"
    >
      {pending ? "Clearing…" : "Clear chat"}
    </button>
  );
}
