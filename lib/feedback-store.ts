export type SavedFeedback = {
  id: string;
  savedAt: string;
  conceptSlug: string;
  rating: number;
  comment?: string;
};

export type FeedbackInput = {
  conceptSlug: string;
  rating: number;
  comment?: string;
};

const store = new Map<string, SavedFeedback>();

export function saveFeedback(input: FeedbackInput): {
  id: string;
  savedAt: string;
} {
  const id = crypto.randomUUID();
  const savedAt = new Date().toISOString();
  store.set(id, { id, savedAt, ...input });
  return { id, savedAt };
}
