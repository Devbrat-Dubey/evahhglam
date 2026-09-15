import { createApp } from './app';
import { env } from './config/env';

const app = createApp();

const server = app.listen(env.API_PORT, () => {
  console.log(`✦ Evahhglam API listening on http://${env.API_HOST}:${env.API_PORT}/api`);
  console.log(`  env=${env.NODE_ENV} payments=${env.PAYMENT_PROVIDER} metalRates=${env.METAL_RATE_PROVIDER}`);
});

const shutdown = (signal: string) => {
  console.log(`\n${signal} received — shutting down`);
  server.close(() => process.exit(0));
  setTimeout(() => process.exit(1), 5000).unref();
};

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
