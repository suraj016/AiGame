import { supabaseAdmin } from "../config/supabase.js";
import { AppError } from "../utils/errors.js";

export async function assertStoryOwner(storyId, userId) {
  const { data, error } = await supabaseAdmin
    .from("stories")
    .select("id,user_id,deleted_at")
    .eq("id", storyId)
    .maybeSingle();

  if (error) throw new AppError(500, error.message);
  if (!data || data.deleted_at) throw new AppError(404, "Story not found");
  if (data.user_id !== userId) throw new AppError(403, "Forbidden");
  return data;
}

/** Owner can always save progress; others only if the story is published. */
export async function assertStoryPlayable(storyId, userId) {
  const { data, error } = await supabaseAdmin
    .from("stories")
    .select("id,user_id,status,deleted_at")
    .eq("id", storyId)
    .maybeSingle();

  if (error) throw new AppError(500, error.message);
  if (!data || data.deleted_at) throw new AppError(404, "Story not found");
  if (data.user_id === userId) return data;
  if (data.status === "published") return data;
  throw new AppError(403, "Forbidden");
}

export async function assertChapterInUserStory(chapterId, userId) {
  const { data: ch, error } = await supabaseAdmin
    .from("chapters")
    .select("id,story_id")
    .eq("id", chapterId)
    .maybeSingle();

  if (error) throw new AppError(500, error.message);
  if (!ch) throw new AppError(404, "Chapter not found");
  await assertStoryOwner(ch.story_id, userId);
  return { chapterId: ch.id, storyId: ch.story_id };
}

export async function assertSceneInUserStory(sceneId, userId) {
  const { data: sc, error } = await supabaseAdmin
    .from("scenes")
    .select("id,chapter_id")
    .eq("id", sceneId)
    .maybeSingle();

  if (error) throw new AppError(500, error.message);
  if (!sc) throw new AppError(404, "Scene not found");
  const { storyId } = await assertChapterInUserStory(sc.chapter_id, userId);
  return { sceneId: sc.id, chapterId: sc.chapter_id, storyId };
}

export async function assertChoiceInUserStory(choiceId, userId) {
  const { data: c, error } = await supabaseAdmin
    .from("choices")
    .select("id,scene_id")
    .eq("id", choiceId)
    .maybeSingle();

  if (error) throw new AppError(500, error.message);
  if (!c) throw new AppError(404, "Choice not found");
  const { storyId } = await assertSceneInUserStory(c.scene_id, userId);
  return { choiceId: c.id, sceneId: c.scene_id, storyId };
}
