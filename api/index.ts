import 'dotenv/config';
import express, { type Request, Response, NextFunction } from 'express';
import webhookRouter from '../server/routes/webhook.js';
import reviewsRouter from '../server/routes/reviews.js';
import statsRouter from '../server/routes/stats.js';
import githubRouter from '../server/routes/github.js';
import plansRouter from '../server/routes/plans.js';
import healthRouter from '../server/routes/health.js';

const app = express();

declare module 'http' {
  interface IncomingMessage {
    rawBody: unknown;
  }
}

// Webhook body parsing (must come before general JSON parsing)
// GitHub sends webhooks as application/json or application/x-www-form-urlencoded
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

// Register API routes
app.use('/api/health', healthRouter);
app.use('/api/webhook', webhookRouter);
app.use('/api/stats', statsRouter);
app.use('/api/reviews', reviewsRouter);
app.use('/api/github', githubRouter);
app.use('/api/plans', plansRouter);

// Error handler
app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
  console.error('[API Server Error]', err);
  const status = err.status || err.statusCode || 500;
  const message = err.message || 'Internal Server Error';
  res.status(status).json({ 
    error: message, 
    details: err.stack || err.message 
  });
});

export default app;
