import { Router } from "express";
import { z } from "zod";
import * as progress from "../controllers/progressController.js";
import { validateBody, validateParams } from "../middlewares/validate.js";
import { saveProgressSchema } from "../validations/contentSchemas.js";
import { authMiddleware } from "../middlewares/authMiddleware.js";

const storyIdParam = z.object({ storyId: z.string().uuid() });

const router = Router();

router.use(authMiddleware);

router.post("/save", validateBody(saveProgressSchema), progress.saveProgress);
router.delete(
  "/reset/:storyId",
  validateParams(storyIdParam),
  progress.resetProgress
);
router.get("/:storyId", validateParams(storyIdParam), progress.getProgress);

export default router;
