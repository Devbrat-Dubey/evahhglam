import 'dotenv/config';
import { z } from 'zod';

/**
 * Typed, validated environment. Fails fast at boot if something required is
 * missing, so misconfiguration never surfaces as a runtime error mid-request.
 */
const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  API_PORT: z.coerce.number().int().positive().default(4000),
  API_HOST: z.string().default('localhost'),
  CORS_ORIGINS: z
    .string()
    .default('http://localhost:3000,http://localhost:8081')
    .transform((s) => s.split(',').map((o) => o.trim()).filter(Boolean)),

  DATABASE_URL: z.string().optional(),
  /** Force a data source; defaults to prisma when DATABASE_URL is set, else memory. */
  DATA_SOURCE: z.enum(['prisma', 'memory']).optional(),

  JWT_SECRET: z.string().default('dev-only-jwt-secret'),
  JWT_EXPIRES_IN: z.string().default('7d'),

  PAYMENT_PROVIDER: z.enum(['stripe', 'razorpay', 'mock']).default('mock'),
  STRIPE_SECRET_KEY: z.string().optional(),
  STRIPE_PUBLISHABLE_KEY: z.string().optional(),
  RAZORPAY_KEY_ID: z.string().optional(),
  RAZORPAY_KEY_SECRET: z.string().optional(),

  CLOUDINARY_CLOUD_NAME: z.string().optional(),
  CLOUDINARY_API_KEY: z.string().optional(),
  CLOUDINARY_API_SECRET: z.string().optional(),

  METAL_RATE_PROVIDER: z.enum(['mock', 'live']).default('mock'),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error('❌ Invalid environment configuration:');
  console.error(parsed.error.flatten().fieldErrors);
  process.exit(1);
}

export const env = parsed.data;
export type Env = typeof env;
