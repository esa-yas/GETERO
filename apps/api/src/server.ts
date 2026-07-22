import type { FastifyInstance } from 'fastify';
import type { Env } from './config/env.js';

export async function startServer(app: FastifyInstance, env: Env) {
  try {
    await app.listen({ host: env.HOST, port: env.PORT });
    app.log.info(`Getero API listening on http://${env.HOST}:${env.PORT}`);
    app.log.info(`OpenAPI docs at http://${env.HOST}:${env.PORT}/docs`);
  } catch (err) {
    app.log.error(err);
    process.exit(1);
  }

  const shutdown = async (signal: string) => {
    app.log.info({ signal }, 'Shutting down');
    try {
      await app.close();
      process.exit(0);
    } catch (err) {
      app.log.error({ err }, 'Error during shutdown');
      process.exit(1);
    }
  };

  process.once('SIGINT', () => void shutdown('SIGINT'));
  process.once('SIGTERM', () => void shutdown('SIGTERM'));
}
