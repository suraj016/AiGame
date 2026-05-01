import { Router } from "express";
import { z } from "zod";
import * as game from "../controllers/gameController.js";
import { validateBody } from "../middlewares/validate.js";

const gameMessageSchema = z.object({
  message: z.string(),
  history: z
    .array(
      z.object({
        role: z.string(),
        content: z.string(),
        mode: z.string().optional(),
      })
    )
    .optional(),
  sessionSummary: z.string().optional(),
  mode: z.string().optional(),
});

const router = Router();

router.post("/message", validateBody(gameMessageSchema), game.postGameMessage);

export default router;
