import { LeadStatus } from '@prisma/client';
import { prisma } from '../database/prisma.js';

export const createLead = async (userId: string, intentScore?: number) => {
  return prisma.lead.create({
    data: {
      userId,
      status: LeadStatus.COLLECTING,
      intentScore
    }
  });
};

export const getLeadById = async (leadId: string) => {
  return prisma.lead.findUnique({
    where: { id: leadId }
  });
};

export const updateLead = async (
  leadId: string,
  data: { name?: string; phone?: string; serviceNeeded?: string; status?: LeadStatus }
) => {
  const normalized = {
    ...data,
    name: normalizeText(data.name),
    phone: normalizeText(data.phone),
    serviceNeeded: normalizeText(data.serviceNeeded)
  };
  return prisma.lead.update({
    where: { id: leadId },
    data: normalized
  });
};

export const isLeadComplete = (lead: { name?: string | null; phone?: string | null; serviceNeeded?: string | null }) => {
  return Boolean(lead.name && lead.phone && lead.serviceNeeded);
};

const normalizeText = (value?: string) => {
  if (!value) {
    return undefined;
  }
  const trimmed = value.trim();
  if (!trimmed) {
    return undefined;
  }
  return trimmed.length > 255 ? trimmed.slice(0, 255) : trimmed;
};
