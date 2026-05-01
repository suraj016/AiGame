import { Router } from "express";
import { z } from "zod";
import * as choice from "../controllers/choiceController.js";
import { validateBody, validateParams } from "../middlewares/validate.js";
import {
  createChoiceSchema,
  patchChoiceSchema,
} from "../validations/contentSchemas.js";
import { authMiddleware } from "../middlewares/authMiddleware.js";

const sceneIdParam = z.object({ sceneId: z.string().uuid() });
const choiceIdParam = z.object({ choiceId: z.string().uuid() });

const router = Router();

router.use(authMiddleware);

router.post("/create", validateBody(createChoiceSchema), choice.createChoice);
router.get(
  "/scene/:sceneId",
  validateParams(sceneIdParam),
  choice.listChoicesForScene
);
router.patch(
  "/:choiceId",
  validateParams(choiceIdParam),
  validateBody(patchChoiceSchema),
  choice.patchChoice
);
router.delete("/:choiceId", validateParams(choiceIdParam), choice.deleteChoice);

export default router;
