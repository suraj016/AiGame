import { supabaseAdmin } from "../config/supabase.js";
import { sendSuccess, sendFail } from "../utils/response.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { assertStoryPlayable } from "../services/accessService.js";

export const saveProgress = asyncHandler(async (req, res) => {
  const { storyId, currentChapterId, currentSceneId, payload } = req.body;
  await assertStoryPlayable(storyId, req.user.id);

  const row = {
    user_id: req.user.id,
    story_id: storyId,
    current_chapter_id: currentChapterId ?? null,
    current_scene_id: currentSceneId ?? null,
    payload: payload ?? {},
    updated_at: new Date().toISOString(),
  };

  const { data, error } = await supabaseAdmin
    .from("story_progress")
    .upsert(row, { onConflict: "user_id,story_id" })
    .select()
    .single();

  if (error) return sendFail(res, 400, error.message, error.message);
  return sendSuccess(res, data, "Progress saved");
});

export const getProgress = asyncHandler(async (req, res) => {
  const { storyId } = req.params;
  await assertStoryPlayable(storyId, req.user.id);

  const { data, error } = await supabaseAdmin
    .from("story_progress")
    .select("*")
    .eq("user_id", req.user.id)
    .eq("story_id", storyId)
    .maybeSingle();

  if (error) return sendFail(res, 500, error.message, error.message);
  return sendSuccess(res, data);
});

export const resetProgress = asyncHandler(async (req, res) => {
  const { storyId } = req.params;
  await assertStoryPlayable(storyId, req.user.id);

  const { error } = await supabaseAdmin
    .from("story_progress")
    .delete()
    .eq("user_id", req.user.id)
    .eq("story_id", storyId);

  if (error) return sendFail(res, 400, error.message, error.message);
  return sendSuccess(res, { storyId }, "Progress reset");
});
