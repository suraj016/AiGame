import { Router } from "express";
import * as auth from "../controllers/authController.js";
import { validateBody } from "../middlewares/validate.js";
import { signupSchema, loginSchema } from "../validations/authSchemas.js";
import { authMiddleware } from "../middlewares/authMiddleware.js";

const router = Router();

router.post("/signup", validateBody(signupSchema), auth.signup);
router.post("/login", validateBody(loginSchema), auth.login);
router.post("/logout", auth.logout);
router.get("/me", authMiddleware, auth.me);

export default router;
