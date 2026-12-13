import cors from "cors";
import express, { type ErrorRequestHandler } from "express";
import { z } from "zod";

import { aiEnabled } from "./ai.js";
import { config } from "./config.js";
import { HttpError, type ChatService } from "./service.js";

const analyzeBody = z.object({
  fileName: z.string().min(1).max(255),
  text: z.string().min(1),
});
const completedBody = z.object({ completed: z.boolean() });
const askBody = z.object({ question: z.string().trim().min(1).max(500) });

const LOCALHOST = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/;

export function createApp(service: ChatService) {
  const app = express();

  app.use(
    cors({
      origin: (origin, callback) =>
        callback(null, !origin || LOCALHOST.test(origin) || config.corsOrigins.includes(origin)),
    }),
  );
  // WhatsApp exports are capped at 10 MB by the frontend.
  app.use(express.json({ limit: "12mb" }));

  const wrap =
    (handler: express.RequestHandler): express.RequestHandler =>
    (req, res, next) =>
      Promise.resolve(handler(req, res, next)).catch(next);

  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok", ai: aiEnabled() ? config.anthropicModel : "disabled (rule-based)" });
  });

  app.get("/api/items", (_req, res) => res.json(service.getItems()));
  app.get("/api/chats", (_req, res) => res.json(service.getChats()));
  app.get("/api/activity", (_req, res) => res.json(service.getActivity()));

  app.patch("/api/items/:id", (req, res) => {
    const { completed } = completedBody.parse(req.body);
    res.json(service.setItemCompleted(req.params.id, completed));
  });

  app.post(
    "/api/chats/analyze",
    wrap(async (req, res) => {
      res.json(await service.analyzeChat(analyzeBody.parse(req.body)));
    }),
  );

  app.delete("/api/chats/:id", (req, res) => {
    service.deleteChat(req.params.id);
    res.status(204).end();
  });

  app.post(
    "/api/assistant",
    wrap(async (req, res) => {
      res.json(await service.askAssistant(askBody.parse(req.body).question));
    }),
  );

  app.delete("/api/data", (_req, res) => {
    service.reset();
    res.status(204).end();
  });

  app.use((_req, res) => res.status(404).json({ error: "Not found" }));

  const onError: ErrorRequestHandler = (error, _req, res, _next) => {
    if (error instanceof HttpError) return void res.status(error.status).json({ error: error.message });
    if (error instanceof z.ZodError) {
      return void res.status(400).json({ error: error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("; ") });
    }
    if ((error as { type?: string }).type === "entity.too.large") {
      return void res.status(413).json({ error: "File is too large (limit 10 MB)." });
    }
    console.error(error);
    res.status(500).json({ error: "Something went wrong on the server." });
  };
  app.use(onError);

  return app;
}
