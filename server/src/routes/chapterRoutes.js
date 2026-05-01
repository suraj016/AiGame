import { Router } from "express";
import * as chapter from "../controllers/chapterController.js";
import { validateBody, validateParams } from "../middlewares/validate.js";
import { storyIdParam } from "../validations/storySchemas.js";
import {
  createChapterSchema,
  patchChapterSchema,
} from "../validations/contentSchemas.js";
import { z } from "zod";
import { authMiddleware } from "../middlewares/authMiddleware.js";

const chapterIdParam = z.object({ chapterId: z.string().uuid() });

const router = Router();

router.use(authMiddleware);

router.post("/create", validateBody(createChapterSchema), chapter.createChapter);
router.get(
  "/story/:storyId",
  validateParams(storyIdParam),
  chapter.listChaptersForStory
);
router.patch(
  "/:chapterId",
  validateParams(chapterIdParam),
  validateBody(patchChapterSchema),
  chapter.patchChapter
);
router.delete(
  "/:chapterId",
  validateParams(chapterIdParam),
  chapter.deleteChapter
);

export default router;
