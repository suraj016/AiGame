import { z } from "zod";

export const createChapterSchema = z.object({
  storyId: z.string().uuid(),
  title: z.string().min(1).max(200),
  sortOrder: z.number().int().optional(),
});

export const patchChapterSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  sortOrder: z.number().int().optional(),
});

export const createSceneSchema = z.object({
  chapterId: z.string().uuid(),
  title: z.string().max(200).optional().nullable(),
  bodyText: z.string().max(100000).optional().nullable(),
  sortOrder: z.number().int().optional(),
  metadata: z.record(z.unknown()).optional(),
});

export const patchSceneSchema = createSceneSchema.omit({ chapterId: true }).partial();

export const createChoiceSchema = z.object({
  sceneId: z.string().uuid(),
  label: z.string().min(1).max(500),
  targetSceneId: z.string().uuid().optional().nullable(),
  sortOrder: z.number().int().optional(),
});

export const patchChoiceSchema = createChoiceSchema
  .omit({ sceneId: true })
  .partial();

export const saveProgressSchema = z.object({
  storyId: z.string().uuid(),
  currentChapterId: z.string().uuid().optional().nullable(),
  currentSceneId: z.string().uuid().optional().nullable(),
  payload: z.record(z.unknown()).optional(),
});
