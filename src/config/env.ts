import dotenv from 'dotenv';

dotenv.config();

export function required(name: string): string {
  const v = process.env[name];
  if (!v) throw new Error(`Missing required env var: ${name}`);
  return v;
}

export const env = {
  port: Number(process.env.PORT) || 3000,
  nodeEnv: process.env.NODE_ENV || 'development',
  postgresUrl: required('POSTGRES_URL'),
  mongoUrl: required('MONGO_URL'),
  redisUrl: required('REDIS_URL'),
  jwtSecret: required('JWT_SECRET'),
  jwtExpiresIn: Number(process.env.JWT_EXPIRES_IN) || 3600,
  platformAdminToken: required('PLATFORM_ADMIN_TOKEN'),
  devSeedPassword: process.env.DEV_SEED_PASSWORD || 'password',
  logLevel: process.env.LOG_LEVEL || (process.env.NODE_ENV === 'test' ? 'silent' : 'info'),
};
