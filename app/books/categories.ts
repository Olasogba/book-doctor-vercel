export const CATEGORIES = [
  "Fiction",
  "Non-fiction",
  "Self-help",
  "Biography",
  "Science",
  "Technology",
  "Philosophy",
  "History",
  "Other",
] as const;

export type Category = (typeof CATEGORIES)[number];
