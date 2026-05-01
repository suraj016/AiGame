import { supabaseAdmin } from "../config/supabase.js";
import { sendSuccess, sendFail } from "../utils/response.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import {
  assertChapterInUserStory,
  assertSceneInUserStory,
} from "../services/accessService.js";

export const createScene = asyncHandler(async (req, res) => {
  const { chapterId, title, bodyText, sortOrder, metadata } = req.body;
  await assertChapterInUserStory(chapterId, req.user.id);

  const { data, error } = await supabaseAdmin
    .from("scenes")
    .insert({
      chapter_id: chapterId,
      title: title ?? null,
      body_text: bodyText ?? null,
      sort_order: sortOrder ?? 0,
      metadata: metadata ?? {},
    })
    .select()
    .single();

  if (error) return sendFail(res, 400, error.message, error.message);
  return sendSuccess(res, data, "Scene created", 201);
});

/** GET /api/scenes/chapter/:chapterId */
export const listScenesForChapter = asyncHandler(async (req, res) => {
  const { chapterId } = req.params;
  await assertChapterInUserStory(chapterId, req.user.id);

  const { data, error } = await supabaseAdmin
    .from("scenes")
    .select("*")
    .eq("chapter_id", chapterId)
    .order("sort_order", { ascending: true });

  if (error) return sendFail(res, 500, error.message, error.message);
  return sendSuccess(res, data);
});

export const patchScene = asyncHandler(async (req, res) => {
  const { sceneId } = req.params;
  await assertSceneInUserStory(sceneId, req.user.id);

  const patch = { updated_at: new Date().toISOString() };
  if (req.body.title !== undefined) patch.title = req.body.title;
  if (req.body.bodyText !== undefined) patch.body_text = req.body.bodyText;
  if (req.body.sortOrder !== undefined) patch.sort_order = req.body.sortOrder;
  if (req.body.metadata !== undefined) patch.metadata = req.body.metadata;

  const { data, error } = await supabaseAdmin
    .from("scenes")
    .update(patch)
    .eq("id", sceneId)
    .select()
    .single();

  if (error) return sendFail(res, 400, error.message, error.message);
  return sendSuccess(res, data, "Scene updated");
});

export const deleteScene = asyncHandler(async (req, res) => {
  const { sceneId } = req.params;
  await assertSceneInUserStory(sceneId, req.user.id);

  const { error } = await supabaseAdmin.from("scenes").delete().eq("id", sceneId);

  if (error) return sendFail(res, 400, error.message, error.message);
  return sendSuccess(res, { sceneId }, "Scene deleted");
});
