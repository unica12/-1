import 'dotenv/config';
import { z } from 'zod';

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().default(3000),
  DATABASE_URL: z.string().min(1),
  REDIS_URL: z.string().min(1),
  TELEGRAM_BOT_TOKEN: z.string().min(1),
  OPENAI_API_KEY: z.string().min(1),
  OPENAI_MODEL: z.string().default('gpt-4o-mini'),
  OPENAI_TEMPERATURE: z.coerce.number().min(0).max(1).default(0.4),
  MANAGER_CHAT_ID: z.coerce.number(),
  SYSTEM_PROMPT: z.string().min(1),
  MAX_MESSAGE_LENGTH: z.coerce.number().default(1200),
  RATE_LIMIT_WINDOW_SECONDS: z.coerce.number().default(30),
  RATE_LIMIT_MAX: z.coerce.number().default(15),
  LEAD_SCORE_THRESHOLD: z.coerce.number().min(0).max(1).default(0.75)
});

export const env = envSchema.parse(process.env);
