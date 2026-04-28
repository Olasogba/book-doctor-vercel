"use server";

import { auth } from "@clerk/nextjs/server";
import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db, chatThreads, chatMessages } from "@/lib/db";

export async function clearThread(threadId: string): Promise<void> {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const owned = await db
    .select({ id: chatThreads.id })
    .from(chatThreads)
    .where(and(eq(chatThreads.id, threadId), eq(chatThreads.userId, userId)))
    .limit(1);

  if (!owned[0]) return;

  await db.delete(chatMessages).where(eq(chatMessages.threadId, threadId));
  revalidatePath("/doctor");
}
