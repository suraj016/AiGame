import { supabaseAdmin } from "../config/supabase.js";
import { sendSuccess, sendFail } from "../utils/response.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { assertStoryOwner } from "../services/accessService.js";

export const createStory = asyncHandler(async (req, res) => {
  const { title, description, genre, status, settings } = req.body;

  const { data, error } = await supabaseAdmin
    .from("stories")
    .insert({
      user_id: req.user.id,
      title,
      description: description ?? null,
      genre: genre ?? null,
      status: status ?? "draft",
      settings: settings ?? {},
    })
    .select()
    .single();

  if (error) return sendFail(res, 400, error.message, error.message);
  return sendSuccess(res, data, "Story created", 201);
});

export const listStories = asyncHandler(async (req, res) => {
  const { data, error } = await supabaseAdmin
    .from("stories")
    .select("*")
    .eq("user_id", req.user.id)
    .is("deleted_at", null)
    .order("updated_at", { ascending: false });

  if (error) return sendFail(res, 500, error.message, error.message);
  return sendSuccess(res, data);
});

export const getStory = asyncHandler(async (req, res) => {
  const { id } = req.params;
  await assertStoryOwner(id, req.user.id);

  const { data, error } = await supabaseAdmin
    .from("stories")
    .select("*")
    .eq("id", id)
    .single();

  if (error) return sendFail(res, 500, error.message, error.message);
  return sendSuccess(res, data);
});

export const patchStory = asyncHandler(async (req, res) => {
  const { id } = req.params;
  await assertStoryOwner(id, req.user.id);

  const { title, description, genre, status, settings } = req.body;
  const patch = { updated_at: new Date().toISOString() };
  if (title !== undefined) patch.title = title;
  if (description !== undefined) patch.description = description;
  if (genre !== undefined) patch.genre = genre;
  if (status !== undefined) patch.status = status;
  if (settings !== undefined) patch.settings = settings;

  const { data, error } = await supabaseAdmin
    .from("stories")
    .update(patch)
    .eq("id", id)
    .select()
    .single();

  if (error) return sendFail(res, 400, error.message, error.message);
  return sendSuccess(res, data, "Story updated");
});

export const deleteStory = asyncHandler(async (req, res) => {
  const { id } = req.params;
  await assertStoryOwner(id, req.user.id);

  const { error } = await supabaseAdmin
    .from("stories")
    .update({
      deleted_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    })
    .eq("id", id);

  if (error) return sendFail(res, 400, error.message, error.message);
  return sendSuccess(res, { id }, "Story deleted");
});
