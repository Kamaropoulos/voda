import app from './app.js';
import { env } from './config/env.js';
import { connectMongo } from './db/mongo/client.js';

await connectMongo();

app.listen(env.port, () => {
  console.log(`Server running on http://localhost:${env.port} [${env.nodeEnv}]`);
});
