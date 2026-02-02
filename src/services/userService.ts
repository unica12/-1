import { prisma } from '../database/prisma.js';

export const getOrCreateUser = async (telegramUser: {
  id: number;
  username?: string | null;
  first_name?: string | null;
  last_name?: string | null;
}) => {
  const telegramId = BigInt(telegramUser.id);
  const existing = await prisma.user.findUnique({
    where: { telegramId }
  });

  if (existing) {
    return existing;
  }

  return prisma.user.create({
    data: {
      telegramId,
      username: telegramUser.username ?? undefined,
      firstName: telegramUser.first_name ?? undefined,
      lastName: telegramUser.last_name ?? undefined
    }
  });
};

export const setActiveLead = async (userId: string, leadId: string | null) => {
  return prisma.user.update({
    where: { id: userId },
    data: { activeLeadId: leadId }
  });
};
