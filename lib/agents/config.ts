import "server-only";
import { openai } from "@ai-sdk/openai";

const CHAT_MODEL_ID = process.env.OPENAI_CHAT_MODEL ?? "gpt-4o-mini";
const CATEGORIZATION_MODEL_ID =
  process.env.OPENAI_CATEGORIZATION_MODEL ?? "gpt-4o-mini";

export const chatModel = () => ({
  id: CHAT_MODEL_ID,
  model: openai(CHAT_MODEL_ID),
});

export const categorizationModel = () => ({
  id: CATEGORIZATION_MODEL_ID,
  model: openai(CATEGORIZATION_MODEL_ID),
});

export const AGENT_LIMITS = {
  chatMaxSteps: 5,
  categorizationMaxSteps: 3,
  chatMaxDurationSec: 60,
} as const;
