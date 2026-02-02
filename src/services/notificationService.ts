import { env } from '../config/env.js';
import { formatLeadNotification } from '../utils/leadFormatter.js';
import type { Lead } from '@prisma/client';
import type { Telegraf } from 'telegraf';

export const notifyManager = async (bot: Telegraf, lead: Lead, prefix?: string) => {
  const message = prefix ? `${prefix}\n\n${formatLeadNotification(lead)}` : formatLeadNotification(lead);
  await bot.telegram.sendMessage(env.MANAGER_CHAT_ID, message);
};
