import { z } from "zod";

export const createStorySchema = z.object({
  title: z.string().min(1).max(200),
  description: z.string().max(5000).optional().nullable(),
  genre: z.string().max(80).optional().nullable(),
  status: z.enum(["draft", "published"]).optional(),
  settings: z.record(z.unknown()).optional(),
});

export const patchStorySchema = createStorySchema.partial();

export const uuidParam = z.object({
  id: z.string().uuid(),
});

export const storyIdParam = z.object({
  storyId: z.string().uuid(),
});

export const chapterIdParam = z.object({
  chapterId: z.string().uuid(),
});

export const sceneIdParam = z.object({
  sceneId: z.string().uuid(),
});

export const choiceIdParam = z.object({
  choiceId: z.string().uuid(),
});
