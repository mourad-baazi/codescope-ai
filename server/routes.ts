import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import webhookRouter from "./routes/webhook.js";
import reviewsRouter from "./routes/reviews.js";
import statsRouter from "./routes/stats.js";
import githubRouter from "./routes/github.js";
import plansRouter from "./routes/plans.js";
import healthRouter from "./routes/health.js";

export async function registerRoutes(app: Express): Promise<Server> {
  // Register health check route (no auth required)
  app.use('/api/health', healthRouter);

  // Register webhook routes
  app.use('/api/webhook', webhookRouter);
  
  // Register stats route FIRST (before /api/reviews/:id to avoid conflict)
  app.use('/api/stats', statsRouter);
  
  // Register reviews routes
  app.use('/api/reviews', reviewsRouter);
  
  // Register GitHub integration routes
  app.use('/api/github', githubRouter);
  
  // Register plans and usage routes
  app.use('/api/plans', plansRouter);

  // put application routes here
  // prefix all routes with /api

  // use storage to perform CRUD operations on the storage interface
  // e.g. storage.insertUser(user) or storage.getUserByUsername(username)

  const httpServer = createServer(app);

  return httpServer;
}
