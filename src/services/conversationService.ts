import { prisma } from '../database/prisma.js';
import { ConversationRole } from '@prisma/client';

export const appendConversation = async (userId: string, role: ConversationRole, content: string) => {
  return prisma.conversation.create({
    data: {
      userId,
      role,
      content
    }
  });
};

export const getConversationHistory = async (userId: string, limit = 10) => {
  const items = await prisma.conversation.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' },
    take: limit
  });

  return items
    .reverse()
    .map((item) => ({
      role: item.role === ConversationRole.USER ? 'user' : 'assistant',
      content: item.content
    }));
};
