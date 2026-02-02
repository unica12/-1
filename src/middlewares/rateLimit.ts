import { Context, Next } from 'telegraf';
import { rateLimiter } from '../services/rateLimiter.js';

export const rateLimitMiddleware = async (ctx: Context, next: Next) => {
  const userId = ctx.from?.id;
  if (!userId) {
    return next();
  }

  const result = await rateLimiter(String(userId));
  if (!result.allowed) {
    await ctx.reply('You are sending messages too quickly. Please wait a moment and try again.');
    return;
  }

  return next();
};
