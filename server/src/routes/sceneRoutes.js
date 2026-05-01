import { Router } from "express";
import { z } from "zod";
import * as scene from "../controllers/sceneController.js";
import { validateBody, validateParams } from "../middlewares/validate.js";
import {
  createSceneSchema,
  patchSceneSchema,
} from "../validations/contentSchemas.js";
import { authMiddleware } from "../middlewares/authMiddleware.js";

const chapterIdParam = z.object({ chapterId: z.string().uuid() });
const sceneIdParam = z.object({ sceneId: z.string().uuid() });

const router = Router();

router.use(authMiddleware);

router.post("/create", validateBody(createSceneSchema), scene.createScene);
router.get(
  "/chapter/:chapterId",
  validateParams(chapterIdParam),
  scene.listScenesForChapter
);
router.patch(
  "/:sceneId",
  validateParams(sceneIdParam),
  validateBody(patchSceneSchema),
  scene.patchScene
);
router.delete("/:sceneId", validateParams(sceneIdParam), scene.deleteScene);

export default router;
