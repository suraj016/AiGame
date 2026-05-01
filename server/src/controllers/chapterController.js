import { supabaseAdmin } from "../config/supabase.js";
import { sendSuccess, sendFail } from "../utils/response.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import {
  assertStoryOwner,
  assertChapterInUserStory,
} from "../services/accessService.js";

export const createChapter = asyncHandler(async (req, res) => {
  const { storyId, title, sortOrder } = req.body;
  await assertStoryOwner(storyId, req.user.id);

  const { data, error } = await supabaseAdmin
    .from("chapters")
    .insert({
      story_id: storyId,
      title,
      sort_order: sortOrder ?? 0,
    })
    .select()
    .single();

  if (error) return sendFail(res, 400, error.message, error.message);
  return sendSuccess(res, data, "Chapter created", 201);
});

/** GET /api/chapters/story/:storyId — lists chapters for a story (avoids param clash with :chapterId). */
export const listChaptersForStory = asyncHandler(async (req, res) => {
  const { storyId } = req.params;
  await assertStoryOwner(storyId, req.user.id);

  const { data, error } = await supabaseAdmin
    .from("chapters")
    .select("*")
    .eq("story_id", storyId)
    .order("sort_order", { ascending: true });

  if (error) return sendFail(res, 500, error.message, error.message);
  return sendSuccess(res, data);
});

export const patchChapter = asyncHandler(async (req, res) => {
  const { chapterId } = req.params;
  await assertChapterInUserStory(chapterId, req.user.id);

  const patch = { updated_at: new Date().toISOString() };
  if (req.body.title !== undefined) patch.title = req.body.title;
  if (req.body.sortOrder !== undefined) patch.sort_order = req.body.sortOrder;

  const { data, error } = await supabaseAdmin
    .from("chapters")
    .update(patch)
    .eq("id", chapterId)
    .select()
    .single();

  if (error) return sendFail(res, 400, error.message, error.message);
  return sendSuccess(res, data, "Chapter updated");
});

export const deleteChapter = asyncHandler(async (req, res) => {
  const { chapterId } = req.params;
  await assertChapterInUserStory(chapterId, req.user.id);

  const { error } = await supabaseAdmin.from("chapters").delete().eq("id", chapterId);

  if (error) return sendFail(res, 400, error.message, error.message);
  return sendSuccess(res, { chapterId }, "Chapter deleted");
});
