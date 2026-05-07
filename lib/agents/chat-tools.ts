import "server-only";
import { z } from "zod";
import {
  getMyLibrary,
  getRecentlyFinished,
  getReadingStats,
} from "@/lib/books/agent-tools";
import type { Logger } from "@/lib/logger";

/**
 * Build the chat agent's tool set. Accepts a request-scoped logger so each
 * tool call gets logged with the same requestId/userId fields as the rest
 * of the request.
 */
export function buildChatTools(log: Logger) {
  return {
    getMyLibrary: {
      description:
        "Returns the user's full library, grouped by status: currently reading, want to read, finished.",
      inputSchema: z.object({}),
      execute: async () => {
        const start = Date.now();
        try {
          const result = await getMyLibrary();
          log.info("agent.tool.getMyLibrary.ok", {
            ms: Date.now() - start,
            reading: result.reading.length,
            wantToRead: result.wantToRead.length,
            finished: result.finished.length,
          });
          return result;
        } catch (err) {
          log.error("agent.tool.getMyLibrary.failed", {
            ms: Date.now() - start,
            err,
          });
          throw err;
        }
      },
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
      execute: async ({ limit }: { limit: number }) => {
        const start = Date.now();
        try {
          const rows = await getRecentlyFinished(limit);
          log.info("agent.tool.getRecentlyFinished.ok", {
            ms: Date.now() - start,
            limit,
            count: rows.length,
          });
          return rows;
        } catch (err) {
          log.error("agent.tool.getRecentlyFinished.failed", {
            ms: Date.now() - start,
            err,
          });
          throw err;
        }
      },
    },
    getReadingStats: {
      description:
        "Returns aggregate stats: total books, counts by status, and category breakdown.",
      inputSchema: z.object({}),
      execute: async () => {
        const start = Date.now();
        try {
          const stats = await getReadingStats();
          log.info("agent.tool.getReadingStats.ok", {
            ms: Date.now() - start,
            totalBooks: stats.totalBooks,
          });
          return stats;
        } catch (err) {
          log.error("agent.tool.getReadingStats.failed", {
            ms: Date.now() - start,
            err,
          });
          throw err;
        }
      },
    },
  };
}
