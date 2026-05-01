import express from "express";
import cors from "cors";
import helmet from "helmet";
import authRoutes from "./routes/authRoutes.js";
import storyRoutes from "./routes/storyRoutes.js";
import chapterRoutes from "./routes/chapterRoutes.js";
import sceneRoutes from "./routes/sceneRoutes.js";
import choiceRoutes from "./routes/choiceRoutes.js";
import progressRoutes from "./routes/progressRoutes.js";
import gameRoutes from "./routes/gameRoutes.js";
import { errorHandler } from "./middlewares/errorHandler.js";

const app = express();

const origin =
  process.env.CLIENT_ORIGIN?.split(",").map((s) => s.trim()) ?? true;

app.use(helmet());
app.use(
  cors({
    origin,
    credentials: true,
  })
);
app.use(express.json({ limit: "2mb" }));

app.get("/health", (req, res) => {
  res.json({ ok: true, service: "ai-adventure-game-api" });
});

app.use("/api/auth", authRoutes);
app.use("/api/stories", storyRoutes);
app.use("/api/chapters", chapterRoutes);
app.use("/api/scenes", sceneRoutes);
app.use("/api/choices", choiceRoutes);
app.use("/api/progress", progressRoutes);
app.use("/api/game", gameRoutes);

app.use(errorHandler);

export default app;
