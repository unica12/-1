import { Context } from 'telegraf';
import { logger } from '../utils/logger.js';

export const handleError = async (error: unknown, ctx: Context) => {
  logger.error({ error, updateId: ctx.update.update_id }, 'Unhandled bot error');
  try {
    await ctx.reply('Sorry, something went wrong. Please try again soon.');
  } catch (replyError) {
    logger.error({ error: replyError }, 'Failed to send error reply');
  }
};
