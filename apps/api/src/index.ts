import { loadEnv } from './config/env.js';
import { buildApp } from './app.js';
import { startServer } from './server.js';

async function main() {
  const env = loadEnv();
  const app = await buildApp({ env });
  await startServer(app, env);
}

main().catch((err) => {
  console.error('Failed to start Getero API', err);
  process.exit(1);
});
