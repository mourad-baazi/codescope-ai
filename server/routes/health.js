import { Router } from 'express';
import { createClient } from '@supabase/supabase-js';

const router = Router();

/**
 * GET /api/health
 * Returns the health status of the application and database connectivity.
 */
router.get('/', async (_req, res) => {
  const startTime = Date.now();
  
  let databaseStatus = 'disconnected';
  let latencyMs = 0;
  let error;

  try {
    const supabaseUrl = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || 'https://placeholder.supabase.co';
    const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || 'placeholder-key';

    if (!process.env.SUPABASE_URL && !process.env.VITE_SUPABASE_URL) {
      throw new Error('Missing Supabase credentials');
    }

    const supabase = createClient(supabaseUrl, supabaseKey);

    // Simple connectivity check with a 5-second timeout
    const timeoutPromise = new Promise((_, reject) => {
      setTimeout(() => reject(new Error('Database query timed out (5s)')), 5000);
    });

    const queryPromise = supabase.rpc('pg_backend_pid').then(({ error: queryError }) => {
      if (queryError) {
        return supabase.from('subscriptions').select('id').limit(1);
      }
      return { error: null };
    });

    const result = await Promise.race([queryPromise, timeoutPromise]);
    
    if (result?.error) {
      const errorCode = result.error.code;
      const isConnectionError = ['PGRST301', 'PGRST000', 'ERR_CONNECTION'].some(
        code => errorCode?.includes(code)
      );
      
      if (isConnectionError) {
        throw new Error(result.error.message);
      }
      databaseStatus = 'connected';
    } else {
      databaseStatus = 'connected';
    }
  } catch (err) {
    databaseStatus = 'disconnected';
    error = err.message || 'Unknown error';
  }

  latencyMs = Date.now() - startTime;

  const status = databaseStatus === 'connected' ? 'ok' : 'degraded';

  res.json({
    status,
    database: databaseStatus,
    timestamp: new Date().toISOString(),
    latency_ms: latencyMs,
    ...(error && { error }),
  });
});

export default router;
