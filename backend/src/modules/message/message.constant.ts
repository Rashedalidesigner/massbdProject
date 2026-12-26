
export const MESSAGE_TYPES = [
  "TEXT",
  "IMAGE",
  "FILE",
] as const;

export type MessageType =
  (typeof MESSAGE_TYPES)[number];
