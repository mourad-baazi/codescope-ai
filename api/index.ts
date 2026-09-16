import express, { type Request, Response, NextFunction } from 'express';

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

// Lazy router loading with diagnostic error capture
let routesLoaded = false;
let routesError: string | null = null;

async function initRoutes() {
  if (routesLoaded) return;
  try {
    const [
      { default: healthRouter },
      { default: webhookRouter },
      { default: statsRouter },
      { default: reviewsRouter },
      { default: githubRouter },
      { default: plansRouter },
    ] = await Promise.all([
      import('../server/routes/health.js'),
      import('../server/routes/webhook.js'),
      import('../server/routes/stats.js'),
      import('../server/routes/reviews.js'),
      import('../server/routes/github.js'),
      import('../server/routes/plans.js'),
    ]);

    app.use('/api/health', healthRouter);
    app.use('/api/webhook', webhookRouter);
    app.use('/api/stats', statsRouter);
    app.use('/api/reviews', reviewsRouter);
    app.use('/api/github', githubRouter);
    app.use('/api/plans', plansRouter);

    routesLoaded = true;
  } catch (err: any) {
    console.error('❌ Failed loading API routes:', err);
    routesError = err?.stack || err?.message || String(err);
  }
}

// Ensure routes are loaded before handling any API request
app.use(async (_req: Request, res: Response, next: NextFunction) => {
  await initRoutes();
  if (routesError) {
    return res.status(500).json({
      error: 'API Router Initialization Failed',
      details: routesError
    });
  }
  next();
});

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
