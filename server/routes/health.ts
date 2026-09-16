import { Router } from 'express';
import { createClient } from '@supabase/supabase-js';

const router = Router();

/**
 * GET /api/health
 * Returns the health status of the application and database connectivity.
 * Used by the frontend DatabaseStatus component to show a live indicator.
 */
router.get('/', async (_req, res) => {
  const startTime = Date.now();
  
  let databaseStatus: 'connected' | 'disconnected' = 'disconnected';
  let latencyMs = 0;
  let error: string | undefined;

  try {
    const supabaseUrl = process.env.SUPABASE_URL;
    const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!supabaseUrl || !supabaseKey) {
      throw new Error('Missing Supabase credentials');
    }

    const supabase = createClient(supabaseUrl, supabaseKey);

    // Simple connectivity check with a 5-second timeout
    const timeoutPromise = new Promise((_, reject) => {
      setTimeout(() => reject(new Error('Database query timed out (5s)')), 5000);
    });

    const queryPromise = supabase.rpc('pg_backend_pid').then(({ error: queryError }) => {
      // If rpc doesn't exist, fallback to a simple table query
      if (queryError) {
        // Try a simple select from any table - just need connectivity proof
        return supabase.from('subscriptions').select('id').limit(1);
      }
      return { error: null };
    });

    const result = await Promise.race([queryPromise, timeoutPromise]) as any;
    
    if (result?.error) {
      // Even if the query "fails" (e.g. table not found), the fact that Supabase
      // responded means the database IS connected. We only care about network/auth failures.
      const errorCode = result.error.code;
      const isConnectionError = ['PGRST301', 'PGRST000', 'ERR_CONNECTION'].some(
        code => errorCode?.includes(code)
      );
      
      if (isConnectionError) {
        throw new Error(result.error.message);
      }
      // Non-connection errors mean the DB IS reachable
      databaseStatus = 'connected';
    } else {
      databaseStatus = 'connected';
    }
  } catch (err: any) {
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
