import { Telegraf } from 'telegraf';
import { message } from 'telegraf/filters';
import { env } from '../config/env.js';
import { rateLimitMiddleware } from '../middlewares/rateLimit.js';
import { handleError } from '../middlewares/errorHandler.js';
import { logger } from '../utils/logger.js';
import { getOrCreateUser, setActiveLead } from '../services/userService.js';
import { appendConversation, getConversationHistory } from '../services/conversationService.js';
import { createLead, getLeadById, isLeadComplete, updateLead } from '../services/leadService.js';
import { detectLeadIntent, extractLeadData, generateAssistantReply } from '../ai/assistant.js';
import { ConversationRole, LeadStatus } from '@prisma/client';
import { notifyManager } from '../services/notificationService.js';

export const createBot = () => {
  const bot = new Telegraf(env.TELEGRAM_BOT_TOKEN);

  bot.use(rateLimitMiddleware);

  bot.start(async (ctx) => {
    await ctx.reply('Hi! I\'m here to help. Tell me what you\'re looking for and I\'ll assist.');
  });

  bot.on(message('text'), async (ctx) => {
    const text = ctx.message.text.trim();
    if (!text) {
      return;
    }
    if (text.length > env.MAX_MESSAGE_LENGTH) {
      await ctx.reply('That message is a bit long. Could you please summarize it in a shorter note?');
      return;
    }

    const user = await getOrCreateUser(ctx.from);
    const history = await getConversationHistory(user.id, 8);

    const existingLeadId = user.activeLeadId;
    if (existingLeadId) {
      const lead = await getLeadById(existingLeadId);
      if (lead && lead.status === LeadStatus.COLLECTING) {
        const extracted = await extractLeadData(text);
        const updatedLead = await updateLead(existingLeadId, {
          name: extracted.name ?? lead.name ?? undefined,
          phone: extracted.phone ?? lead.phone ?? undefined,
          serviceNeeded: extracted.serviceNeeded ?? lead.serviceNeeded ?? undefined
        });

        if (isLeadComplete(updatedLead)) {
          const qualifiedLead = await updateLead(existingLeadId, { status: LeadStatus.QUALIFIED });
          await setActiveLead(user.id, null);
          await ctx.reply('Thanks! A specialist will reach out shortly.');
          await notifyManager(bot, qualifiedLead, '✅ Lead qualified');
        } else {
          await ctx.reply('Thanks! Could you share any missing details (name, phone, or service needed)?');
        }

        await appendConversation(user.id, ConversationRole.USER, text);
        return;
      }
    }

    const assistantReply = await generateAssistantReply(history, text);

    await appendConversation(user.id, ConversationRole.USER, text);
    await appendConversation(user.id, ConversationRole.ASSISTANT, assistantReply);

    await ctx.reply(assistantReply);

    const intent = await detectLeadIntent(text);
    if (intent.score >= env.LEAD_SCORE_THRESHOLD) {
      const lead = await createLead(user.id, intent.score);
      await setActiveLead(user.id, lead.id);
      await notifyManager(bot, lead, '🔥 Hot lead detected');
      await ctx.reply('Great to hear! Could you share your name, phone number, and the service you need?');
    }
  });

  bot.catch((error, ctx) => {
    logger.error({ error }, 'Bot error');
    void handleError(error, ctx);
  });

  return bot;
};
