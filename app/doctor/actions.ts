"use server";

import { z } from "zod";
import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db, chatThreads, chatMessages } from "@/lib/db";
import { requireUserId } from "@/lib/books/queries";
import { logger } from "@/lib/logger";
import { ValidationError } from "@/lib/errors";

const log = logger.child({ module: "doctor/actions" });

const ClearThreadSchema = z.object({
  threadId: z.string().uuid("Invalid thread id"),
});

export async function clearThread(threadId: string): Promise<void> {
  const userId = await requireUserId();

  const parsed = ClearThreadSchema.safeParse({ threadId });
  if (!parsed.success) {
    log.warn("chat.clear_invalid_thread_id", { threadId });
    throw new ValidationError("Invalid thread id");
  }

  const owned = await db
    .select({ id: chatThreads.id })
    .from(chatThreads)
    .where(
      and(
        eq(chatThreads.id, parsed.data.threadId),
        eq(chatThreads.userId, userId),
      ),
    )
    .limit(1);

  if (!owned[0]) {
    log.warn("chat.clear_not_owned", { userId, threadId });
    return;
  }

  await db
    .delete(chatMessages)
    .where(eq(chatMessages.threadId, parsed.data.threadId));

  log.info("chat.cleared", { userId, threadId });

  revalidatePath("/doctor");
}
