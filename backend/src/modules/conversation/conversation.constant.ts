
export const CONVERSATION_STATUS = [
  "ACTIVE",
  "BLOCKED",
] as const;

export type ConversationStatus =
  (typeof CONVERSATION_STATUS)[number];
