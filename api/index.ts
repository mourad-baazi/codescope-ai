import express, { type Request, Response, NextFunction } from 'express';
// @ts-ignore
import healthRouter from '../server/routes/health.js';
// @ts-ignore
import webhookRouter from '../server/routes/webhook.js';
// @ts-ignore
import statsRouter from '../server/routes/stats.js';
// @ts-ignore
import reviewsRouter from '../server/routes/reviews.js';
// @ts-ignore
import githubRouter from '../server/routes/github.js';
// @ts-ignore
import plansRouter from '../server/routes/plans.js';

const app = express();

declare module 'http' {
  interface IncomingMessage {
    rawBody: unknown;
  }
}

// Webhook body parsing (must come before general JSON parsing)
app.use('/api/webhook/github', express.urlencoded({
  extended: false,
  verify: (req, _res, buf) => {
    req.rawBody = buf;
  },
}));

app.use('/api/webhook/github', express.json({
  verify: (req, _res, buf) => {
    req.rawBody = buf;
  },
}));

// General body parsing for all other routes
app.use(express.json({
  verify: (req, _res, buf) => {
    req.rawBody = buf;
  },
}));
app.use(express.urlencoded({ extended: false }));

// Register API routers statically so Vercel/esbuild bundles them cleanly
app.use('/api/health', healthRouter);
app.use('/api/webhook', webhookRouter);
app.use('/api/stats', statsRouter);
app.use('/api/reviews', reviewsRouter);
app.use('/api/github', githubRouter);
app.use('/api/plans', plansRouter);

// Global Error handler
app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
  console.error('[API Server Error]', err);
  const status = err.status || err.statusCode || 500;
  const message = err.message || 'Internal Server Error';
  res.status(status).json({ 
    error: message, 
    details: err?.stack || err?.message || String(err)
  });
});

export default app;
