import { supabaseAdmin } from "../config/supabase.js";
import { sendSuccess, sendFail } from "../utils/response.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import {
  assertSceneInUserStory,
  assertChoiceInUserStory,
} from "../services/accessService.js";

export const createChoice = asyncHandler(async (req, res) => {
  const { sceneId, label, targetSceneId, sortOrder } = req.body;
  await assertSceneInUserStory(sceneId, req.user.id);

  if (targetSceneId) {
    await assertSceneInUserStory(targetSceneId, req.user.id);
  }

  const { data, error } = await supabaseAdmin
    .from("choices")
    .insert({
      scene_id: sceneId,
      label,
      target_scene_id: targetSceneId ?? null,
      sort_order: sortOrder ?? 0,
    })
    .select()
    .single();

  if (error) return sendFail(res, 400, error.message, error.message);
  return sendSuccess(res, data, "Choice created", 201);
});

/** GET /api/choices/scene/:sceneId */
export const listChoicesForScene = asyncHandler(async (req, res) => {
  const { sceneId } = req.params;
  await assertSceneInUserStory(sceneId, req.user.id);

  const { data, error } = await supabaseAdmin
    .from("choices")
    .select("*")
    .eq("scene_id", sceneId)
    .order("sort_order", { ascending: true });

  if (error) return sendFail(res, 500, error.message, error.message);
  return sendSuccess(res, data);
});

export const patchChoice = asyncHandler(async (req, res) => {
  const { choiceId } = req.params;
  await assertChoiceInUserStory(choiceId, req.user.id);

  const patch = { updated_at: new Date().toISOString() };
  if (req.body.label !== undefined) patch.label = req.body.label;
  if (req.body.targetSceneId !== undefined) {
    if (req.body.targetSceneId) {
      await assertSceneInUserStory(req.body.targetSceneId, req.user.id);
    }
    patch.target_scene_id = req.body.targetSceneId;
  }
  if (req.body.sortOrder !== undefined) patch.sort_order = req.body.sortOrder;

  const { data, error } = await supabaseAdmin
    .from("choices")
    .update(patch)
    .eq("id", choiceId)
    .select()
    .single();

  if (error) return sendFail(res, 400, error.message, error.message);
  return sendSuccess(res, data, "Choice updated");
});

export const deleteChoice = asyncHandler(async (req, res) => {
  const { choiceId } = req.params;
  await assertChoiceInUserStory(choiceId, req.user.id);

  const { error } = await supabaseAdmin.from("choices").delete().eq("id", choiceId);

  if (error) return sendFail(res, 400, error.message, error.message);
  return sendSuccess(res, { choiceId }, "Choice deleted");
});
