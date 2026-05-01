import { Router } from "express";
import * as story from "../controllers/storyController.js";
import { validateBody, validateParams } from "../middlewares/validate.js";
import {
  createStorySchema,
  patchStorySchema,
  uuidParam,
} from "../validations/storySchemas.js";
import { authMiddleware } from "../middlewares/authMiddleware.js";

const router = Router();

router.use(authMiddleware);

router.post("/create", validateBody(createStorySchema), story.createStory);
router.get("/", story.listStories);
router.get("/:id", validateParams(uuidParam), story.getStory);
router.patch(
  "/:id",
  validateParams(uuidParam),
  validateBody(patchStorySchema),
  story.patchStory
);
router.delete("/:id", validateParams(uuidParam), story.deleteStory);

export default router;
