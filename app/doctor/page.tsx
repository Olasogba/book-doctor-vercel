import { auth } from "@clerk/nextjs/server";
import { Chat } from "./_components/Chat";
import { ClearChatButton } from "./_components/ClearChatButton";
import { getOrCreateThread, loadMessages } from "@/lib/chat/store";

export default async function DoctorPage() {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const threadId = await getOrCreateThread(userId);
  const initialMessages = await loadMessages(threadId);

  return (
    <div className="flex flex-col flex-1">
      <header className="border-b border-amber-200/40 dark:border-stone-800 px-4 sm:px-6 py-5 bg-gradient-to-r from-amber-50/40 to-transparent dark:from-stone-900/40">
        <div className="max-w-3xl mx-auto flex items-start justify-between gap-4">
          <div>
            <h1 className="font-[family-name:var(--font-fraunces)] text-2xl sm:text-3xl font-semibold tracking-tight">
              Doctor Book
            </h1>
            <p className="text-sm text-stone-500 mt-1">
              Your reading companion. Knows your library. Remembers your
              conversation.
            </p>
          </div>
          {initialMessages.length > 0 && <ClearChatButton threadId={threadId} />}
        </div>
      </header>
      <Chat chatId={threadId} initialMessages={initialMessages} />
    </div>
  );
}
