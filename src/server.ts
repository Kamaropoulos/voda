import app from './app.js';
import { env } from './config/env.js';
import { connectMongo, mongoose } from './db/mongo/client.js';
import { pool } from './db/pg/client.js';
import { redis } from './db/redis/client.js';

await connectMongo();

const server = app.listen(env.port, () => {
  console.log(`Server running on http://localhost:${env.port} [${env.nodeEnv}]`);
});

async function shutdown(signal: string): Promise<void> {
  console.log(`${signal} received, shutting down`);
  server.close();
  await Promise.allSettled([pool.end(), mongoose.disconnect(), redis.quit()]);
  process.exit(0);
}

for (const sig of ['SIGTERM', 'SIGINT'] as const) {
  process.on(sig, () => void shutdown(sig));
}
