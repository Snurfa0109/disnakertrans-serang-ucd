// Init DB and cron scheduler on server startup

export async function register() {
  // Run only in Node.js server runtime
  if (process.env.NEXT_RUNTIME === 'nodejs') {
    try {
      const { initDb } = await import('./lib/db');
      await initDb();
      console.log('[Instrumentation] Database initialized');
    } catch (err) {
      console.error('[Instrumentation] Database init failed:', err);
    }

    try {
      const { startScheduler } = await import('./lib/scheduler');
      startScheduler();
      console.log('[Instrumentation] Cron scheduler initialized');
    } catch (err) {
      console.error('[Instrumentation] Scheduler init failed:', err);
    }
  }
}

