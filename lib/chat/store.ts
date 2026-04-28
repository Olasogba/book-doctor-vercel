import "server-only";
import { asc, desc, eq } from "drizzle-orm";
import type { UIMessage } from "ai";
import { db, chatThreads, chatMessages } from "@/lib/db";

export async function getOrCreateThread(userId: string): Promise<string> {
  const existing = await db
    .select({ id: chatThreads.id })
    .from(chatThreads)
    .where(eq(chatThreads.userId, userId))
    .orderBy(desc(chatThreads.createdAt))
    .limit(1);

  if (existing[0]) return existing[0].id;

  const [created] = await db
    .insert(chatThreads)
    .values({ userId })
    .returning({ id: chatThreads.id });
  return created.id;
}

export async function loadMessages(threadId: string): Promise<UIMessage[]> {
  const rows = await db
    .select()
    .from(chatMessages)
    .where(eq(chatMessages.threadId, threadId))
    .orderBy(asc(chatMessages.createdAt));

  return rows.map((r) => ({
    id: r.id,
    role: r.role as UIMessage["role"],
    parts: r.parts as UIMessage["parts"],
  })) as UIMessage[];
}

export async function saveMessages({
  threadId,
  userId,
  messages,
}: {
  threadId: string;
  userId: string;
  messages: UIMessage[];
}): Promise<void> {
  if (messages.length === 0) return;

  for (const m of messages) {
    await db
      .insert(chatMessages)
      .values({
        id: m.id,
        threadId,
        userId,
        role: m.role,
        parts: m.parts,
      })
      .onConflictDoUpdate({
        target: chatMessages.id,
        set: {
          role: m.role,
          parts: m.parts,
        },
      });
  }

  await db
    .update(chatThreads)
    .set({ lastMessageAt: new Date() })
    .where(eq(chatThreads.id, threadId));
}

export async function clearThread(threadId: string): Promise<void> {
  await db.delete(chatMessages).where(eq(chatMessages.threadId, threadId));
}
