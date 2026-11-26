import http from 'node:http';

import { createApp } from './app.js';
import { environment } from './config/environment.js';
import { closeDatabase } from './config/database.js';

const app = createApp();
const server = http.createServer(app);

const start = () => {
  server.listen(environment.PORT, environment.HOST, () => {
    console.log(
      `Nexora API listening on http://${environment.HOST}:${environment.PORT} (${environment.NODE_ENV})`
    );
  });
};

const shutdown = (signal) => {
  console.log(`\n${signal} received. Shutting down gracefully...`);

  server.close(async () => {
    await closeDatabase();
    process.exit(0);
  });

  setTimeout(() => process.exit(1), 10_000).unref();
};

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

start();

export { server };